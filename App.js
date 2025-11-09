import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Button, FlatList, Image, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";

// 🔥 Configura Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDJ8RDDZ2wUuAdRbSWGDJEYYHvPgvOYnKo",
  authDomain: "original2-c625f.firebaseapp.com",
  projectId: "original2-c625f",
  storageBucket: "original2-c625f.firebasestorage.app",
  messagingSenderId: "132663702638",
  appId: "1:132663702638:web:713fe7c677e1f38b30627f"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export default function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [characters, setCharacters] = useState([]);
  const [score, setScore] = useState(0);

  // 🔹 Cargar personajes cuando el usuario inicia sesión
  useEffect(() => {
    if (user) {
      fetch("https://rickandmortyapi.com/api/character")
        .then((res) => res.json())
        .then((data) => setCharacters(data.results))
        .catch((err) => console.error("Error al cargar personajes:", err));
    }
  }, [user]);

  // 🔹 Registrar usuario
  const handleRegister = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      Alert.alert("✅ Registro exitoso", "Ya puedes iniciar sesión");
      setIsRegistering(false);
    } catch (error) {
      Alert.alert("Error al registrar", error.message);
    }
  };

  // 🔹 Iniciar sesión
  const handleLogin = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      setUser(userCredential.user);
    } catch (error) {
      Alert.alert("Error al iniciar sesión", error.message);
    }
  };

  // 🔹 Guardar personaje favorito
  const saveFavorite = async (character) => {
    try {
      await setDoc(doc(db, "favoritos", character.id.toString()), {
        name: character.name,
        species: character.species,
        image: character.image,
        createdAt: new Date(),
      });
      Alert.alert("💾 Guardado", `${character.name} se guardó en Firebase`);
    } catch (error) {
      Alert.alert("Error al guardar", error.message);
    }
  };

  // 🔹 Disparar a personajes malos (Dead, Evil, Mutant, Cronenberg)
  const shootCharacter = (character) => {
    const isEvil =
      character.status === "Dead" || /Evil|Mutant|Monster|Cronenberg/i.test(character.name);

    if (isEvil) {
      setScore((prev) => prev + 10);
      Alert.alert("💥 ¡Disparo certero!", `${character.name} era malo. +10 puntos`);
    } else {
      setScore((prev) => Math.max(0, prev - 5));
      Alert.alert("😬 Fallaste", `${character.name} era bueno. -5 puntos`);
    }
  };

  // 🔹 Cerrar sesión
  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setEmail("");
    setPassword("");
    setScore(0);
  };

  // 🔹 Pantalla de Login / Registro
  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>
          {isRegistering ? "🧾 Registro" : "🔐 Inicio de sesión"}
        </Text>

        <TextInput
          placeholder="Correo electrónico"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          placeholder="Contraseña"
          style={styles.input}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {isRegistering ? (
          <Button title="Registrar" onPress={handleRegister} />
        ) : (
          <Button title="Iniciar sesión" onPress={handleLogin} />
        )}

        <TouchableOpacity onPress={() => setIsRegistering(!isRegistering)}>
          <Text style={styles.link}>
            {isRegistering
              ? "¿Ya tienes cuenta? Inicia sesión"
              : "¿No tienes cuenta? Regístrate"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 🔹 Pantalla principal (juego + API)
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎮 Caza al Impostor</Text>
      <Text style={styles.score}>Puntaje: {score}</Text>
      <Button title="Cerrar sesión" color="#ef4444" onPress={logout} />

      <FlatList
        data={characters}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.image }} style={styles.image} />
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.sub}>
                {item.species} - {item.status}
              </Text>

              <View style={styles.actions}>
                <TouchableOpacity onPress={() => saveFavorite(item)}>
                  <Text style={styles.favorite}>💾 Guardar</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => shootCharacter(item)}>
                  <Text style={styles.shoot}>🔫 Disparar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
}

// 💅 Estilos visuales (modo oscuro estilo Among Us)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#0f172a",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    color: "#f8fafc",
    marginVertical: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#475569",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    backgroundColor: "#f1f5f9",
  },
  link: {
    color: "#38bdf8",
    textAlign: "center",
    marginTop: 10,
  },
  score: {
    color: "#22d3ee",
    fontSize: 18,
    textAlign: "center",
    marginBottom: 10,
  },
  card: {
    flexDirection: "row",
    marginVertical: 8,
    backgroundColor: "#1e293b",
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  info: {
    marginLeft: 10,
    flex: 1,
  },
  name: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#f1f5f9",
  },
  sub: {
    color: "#94a3b8",
    fontSize: 12,
  },
  favorite: {
    color: "#38bdf8",
    fontWeight: "bold",
  },
  shoot: {
    color: "#f87171",
    fontWeight: "bold",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "70%",
    marginTop: 5,
  },
});