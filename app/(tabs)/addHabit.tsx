import useAuth from "@/components/auth-provider/hooks/useAuth";
import { database, HABITS_COLLECTION_ID } from "@/lib/appwrite";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ID } from "react-native-appwrite";
import { Button, SegmentedButtons, Text, TextInput, useTheme } from "react-native-paper";

const buttons = [
    {
        label: "Daily",
        value: "D"
    },
    {
        label: "Monthly",
        value: "M"
    },
    {
        label: "Yearly",
        value: "Y"
    }
]

export default function LoginPage() {
    const { colors } = useTheme()
    const [title, setTitle] = useState("")
    const [description, setDescriptions] = useState("")
    const [frequency, setFrequency] = useState("D")
    const [error, setError] = useState("")
    const { user } = useAuth()

    const router = useRouter()

    const handleSubmit = async () => {
        try {
            if (!user) return

            await database.createDocument("68cddaf60033d57a0451", HABITS_COLLECTION_ID, ID.unique(), {
                user_id: user.$id,
                title,
                description,
                frequency,
                streak_count: 0,
                last_completed: new Date().toISOString()
            })
            setError("")
            router.back()
        } catch (error) {
            if (error instanceof Error) {
                setError(error.message)
                return
            }
            setError("Unknown Error")
        }
    }

    return (
        <View style={styles.container}>
            <TextInput label="Title" mode="outlined" onChangeText={setTitle} style={styles.input} />
            <TextInput label="Description" mode="outlined" onChangeText={setDescriptions} style={styles.input} />
            <View style={styles.frequencyContainer}>
                <SegmentedButtons buttons={buttons} onValueChange={setFrequency} value={frequency} />
            </View>
            <Button mode="contained" onPress={handleSubmit} disabled={!title || !description}>Add Habit</Button>
            {error && <Text style={{ color: colors.error }}>{error}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: "#f5f5f5",
        justifyContent: "center"
    },
    input: {
        marginBottom: 16
    },
    frequencyContainer: {
        marginBottom: 24
    }
})
