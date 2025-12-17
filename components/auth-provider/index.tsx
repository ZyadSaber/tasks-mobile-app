import { account } from "@/lib/appwrite";
import { useEffect, useState } from "react";
import { ID, Models } from "react-native-appwrite";
import { AuthContext } from "./constants";

const AuthProvider = ({ children }: { children: React.ReactNode }) => {

    const [user, setUser] = useState<Models.User<Models.Preferences> | null>(null)
    const [isLoadingUser, setIsLoadingUser] = useState(true)

    const getUser = async () => {
        try {
            const session = await account.get()
            setUser(session)
        } catch (error) {
            if (error) {
                setUser(null)
            }
        } finally {
            setIsLoadingUser(false)
        }
    }

    useEffect(() => {
        getUser()
    }, [])

    const signIn = async (email: string, password: string) => {
        try {
            await account.createEmailPasswordSession(email, password)
            const session = await account.get()
            setUser(session)
            return null
        } catch (error) {
            if (error instanceof Error) {
                return error.message
            }
            return "An Error occurred during signin "
        }
    }

    const signUp = async (email: string, password: string) => {
        try {
            await account.create(ID.unique(), email, password)
            await signIn(email, password)
            return null
        } catch (error) {
            if (error instanceof Error) {
                return error.message
            }
            return "An Error occurred during signup "
        }
    }

    const signOut = async () => {
        try {
            await account.deleteSession("current")
            setIsLoadingUser(true)
            setUser(null)
        } catch (error) {
            console.log(error)
        } finally {
            setIsLoadingUser(false)
        }
    }

    return (
        <AuthContext.Provider value={{ signOut, isLoadingUser, user, signUp, signIn }}>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider