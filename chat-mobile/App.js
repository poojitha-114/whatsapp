import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
} from "react-native";
import io from "socket.io-client";

const SOCKET_URL =
  Platform.OS === "web"
    ? "http://localhost:3000"
    : "http://192.168.0.156:3000";

// ✅ ONE SOCKET ONLY
const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  forceNew: true,
});

export default function App() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  const sender = Platform.OS === "web" ? "Web User" : "Mobile User";
  const flatListRef = useRef(null);

  // ✅ STRONG UNIQUE ID GENERATOR
  const createId = () =>
    `${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;

  useEffect(() => {
    socket.removeAllListeners();

    socket.on("message_history", (history) => {
      setMessages(history);
    });

    socket.on("receive_message", (msg) => {
      setMessages((prev) => {
        // ❌ PREVENT DUPLICATES
        if (prev.find((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    });

    return () => socket.removeAllListeners();
  }, []);

  const sendMessage = () => {
    if (!text.trim()) return;

    const now = new Date();

    const msg = {
      id: createId(), // ✅ FIXED
      text,
      sender,
      time: now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      date: now.toLocaleDateString(),
    };

    setMessages((prev) => [...prev, msg]);
    socket.emit("send_message", msg);
    setText("");
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.bubble,
              item.sender === sender ? styles.right : styles.left,
            ]}
          >
            <Text style={styles.sender}>{item.sender}</Text>
            <Text style={styles.text}>{item.text}</Text>
            <Text style={styles.time}>
              {item.date} • {item.time}
            </Text>
          </View>
        )}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Type a message..."
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Text style={styles.sendTxt}>SEND</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ✅ WHATSAPP STYLE
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ece5dd",
    padding: 10,
  },
  bubble: {
    padding: 8,
    borderRadius: 8,
    marginVertical: 4,
    maxWidth: "75%",
  },
  right: {
    alignSelf: "flex-end",
    backgroundColor: "#dcf8c6",
  },
  left: {
    alignSelf: "flex-start",
    backgroundColor: "#fff",
  },
  sender: {
    fontSize: 11,
    fontWeight: "bold",
  },
  text: {
    fontSize: 16,
    marginVertical: 2,
  },
  time: {
    fontSize: 10,
    alignSelf: "flex-end",
    color: "#555",
  },
  inputRow: {
    flexDirection: "row",
    marginTop: 5,
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  sendBtn: {
    backgroundColor: "#25d366",
    marginLeft: 6,
    paddingHorizontal: 18,
    borderRadius: 20,
    justifyContent: "center",
  },
  sendTxt: {
    color: "#fff",
    fontWeight: "bold",
  },
});
