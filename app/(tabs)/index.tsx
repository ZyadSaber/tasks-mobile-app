import useAuth from "@/components/auth-provider/hooks/useAuth";
import { client, COMPLETIONS_COLLECTION_ID, database, DATABASE_ID, HABITS_COLLECTION_ID } from "@/lib/appwrite";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { ID, Query } from "react-native-appwrite";
import { Swipeable } from "react-native-gesture-handler";
import { Button, Surface, Text } from "react-native-paper";

export default function Index() {
  const { signOut, user } = useAuth()
  const [habits, setHabits] = useState<any[]>();
  const [completedHapits, setCompletedHabits] = useState<string[]>()

  const swipeableRef = useRef<{ [key: string]: Swipeable | null }>({})

  const fetchHabits = useCallback(async () => {
    try {
      const response = await database.listDocuments(
        DATABASE_ID,
        HABITS_COLLECTION_ID,
        [Query.equal("user_id", user?.$id ?? "")]
      )
      setHabits(response.documents)
    } catch (error) {
      console.error(error)
    }
  }, [user])

  const fetchCompletedHabits = useCallback(async () => {
    try {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const response = await database.listDocuments(
        DATABASE_ID,
        COMPLETIONS_COLLECTION_ID,
        [
          Query.equal("user_id", user?.$id ?? ""),
          Query.greaterThan("completed_at", today.toISOString())
        ]
      )
      setCompletedHabits(response.documents.map((doc) => doc.habit_id))
    } catch (error) {
      console.error(error)
    }
  }, [user])

  useEffect(() => {
    if (user) {
      const habitsChanel = `databases.${DATABASE_ID}.collections.${HABITS_COLLECTION_ID}.documents`
      const habitsSubscription = client.subscribe(
        habitsChanel,
        (response: any) => {
          if (response.events.includes("databases.*.collections.*.documents.*.create")) {
            fetchHabits()
          } else if (response.events.includes("databases.*.collections.*.documents.*.update")) {
            fetchHabits()
          } else if (response.events.includes("databases.*.collections.*.documents.*.delete")) {
            fetchHabits()
          }
        }
      )
      const completionChanel = `databases.${DATABASE_ID}.collections.${COMPLETIONS_COLLECTION_ID}.documents`
      const completionSubscription = client.subscribe(
        completionChanel,
        (response: any) => {
          if (response.events.includes("databases.*.collections.*.documents.*.create")) {
            fetchCompletedHabits()
          }
        }
      )
      fetchHabits()
      fetchCompletedHabits()
      return () => {
        habitsSubscription()
        completionSubscription()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const renderRightActions = () => (
    <View style={styles.swipeActionRight}>
      <MaterialCommunityIcons
        name="check-circle-outline"
        size={32}
        color="#fff"
      />
    </View>
  )

  const renderLeftActions = () => (
    <View style={styles.swipeActionLeft}>
      <MaterialCommunityIcons
        name="trash-can-outline"
        size={32}
        color="#fff"
      />
    </View>
  )

  const handleSwipeableOpen = useCallback((id: string) => async (direction: string) => {
    if (!user) return
    if (direction === "right" && !completedHapits?.includes(id)) {
      const currentData = new Date().toISOString()
      try {
        await database.createDocument(
          DATABASE_ID,
          COMPLETIONS_COLLECTION_ID,
          ID.unique(),
          {
            habit_id: id,
            user_id: user?.$id ?? "",
            completed_at: currentData
          }
        )
        const habit = habits?.find((habit) => habit.$id === id)
        if (!habit) return
        await database.updateDocument(
          DATABASE_ID,
          HABITS_COLLECTION_ID,
          id,
          {
            streak_count: habit.streak_count + 1,
            last_completed: currentData
          }
        )
        await fetchHabits()
        // swipeableRef.current[id]?.close()
      } catch (error) {
        console.error(error)
      }
    } else if (direction === "left") {
      try {
        await database.deleteDocument(DATABASE_ID, HABITS_COLLECTION_ID, id)
        await fetchHabits()
        // swipeableRef.current[id]?.close()
      } catch (error) {
        console.error(error)
      }
    }
    swipeableRef.current[id]?.close()
  }, [completedHapits, fetchHabits, habits, user])

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.title}>Today&apos;s Habit</Text>
        <Button onPress={signOut} icon="logout">Sign Out</Button>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {habits?.length === 0 ?
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No Habits yet. Add your first Habit!</Text>
          </View> :
          habits?.map(({ title, description, streak_count, frequency, $id }, index) => (
            <Swipeable
              ref={(ref) => swipeableRef.current[$id] = ref}
              key={index}
              overshootLeft={false}
              overshootRight={false}
              renderLeftActions={renderLeftActions}
              renderRightActions={renderRightActions}
              onSwipeableOpen={handleSwipeableOpen($id)}
            >
              <Surface style={styles.card} elevation={0}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{title}</Text>
                  <Text style={styles.cardDescription}>{description}</Text>
                  <View style={styles.cardFooter}>
                    <View style={styles.streakBadge}>
                      <MaterialCommunityIcons name="fire" size={18} color="#ff9800" />
                      <Text style={styles.streakText}>{streak_count} days streak</Text>
                    </View>
                    <View style={styles.frequencyBadge}>
                      <Text style={styles.frequencyText}>{frequency}</Text>
                    </View>
                  </View>
                </View>
              </Surface>
            </Swipeable>
          ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5f5"
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignContent: "center",
    marginBottom: 24
  },
  title: {
    fontWeight: "bold"
  },
  card: {
    marginBottom: 18,
    borderRadius: 18,
    backgroundColor: "#e9d7f3",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 4
  },
  cardContent: {
    padding: 20
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#22223b"
  },
  cardDescription: {
    fontSize: 15,
    marginBottom: 16,
    color: "#6c6c80"
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff3e0",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4
  },
  streakText: {
    marginLeft: 6,
    color: "#ff9800",
    fontSize: 14,
    fontWeight: "bold"
  },
  frequencyBadge: {
    backgroundColor: "#ede7f6",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4
  },
  frequencyText: {
    color: "#7c4dff",
    fontWeight: "bold",
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  emptyStateText: {
    color: "#666666"
  },
  swipeActionRight: {
    alignItems: "flex-end",
    justifyContent: "center",
    backgroundColor: "#4caf50",
    flex: 1,
    borderRadius: 18,
    marginBottom: 18,
    marginTop: 2,
    paddingRight: 16
  },
  swipeActionLeft: {
    alignItems: "flex-start",
    justifyContent: "center",
    backgroundColor: "#e53935",
    flex: 1,
    borderRadius: 18,
    marginBottom: 18,
    marginTop: 2,
    paddingLeft: 16
  }
})
