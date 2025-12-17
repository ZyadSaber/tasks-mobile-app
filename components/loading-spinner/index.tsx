import React from "react";
import { StatusBar, StyleSheet, View } from "react-native";
import { ActivityIndicator, MD2Colors } from "react-native-paper";

const FullScreenLoader = ({ visible = false }) => {
    if (!visible) {
        return null;
    }

    return (
        <View style={styles.overlay}>
            <StatusBar
                barStyle="light-content"
                backgroundColor="rgba(0, 0, 0, 0.6)"
            />
            <View style={styles.spinnerContainer}>
                <ActivityIndicator
                    animating={true}
                    color={MD2Colors.blue500}
                    size="large"
                />
            </View>
        </View>
    );
};

export default FullScreenLoader;

const styles = StyleSheet.create({
    // Main overlay style
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
    },
    spinnerContainer: {
        justifyContent: "center",
        alignItems: "center",
    }
});
