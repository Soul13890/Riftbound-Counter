import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as ScreenOrientation from "expo-screen-orientation";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

// --- Règles Riftbound par défaut ---
// 1v1 : premier à 8 points gagne
// 2v2 : premier à 11 points (par équipe) gagne
// (le dernier point a des restrictions spécifiques dans le jeu réel,
// ce compteur se contente de suivre le score, pas d'appliquer la règle du dernier point)

const DEFAULT_TARGET_1V1 = 8;
const DEFAULT_TARGET_2V2 = 11;
const DEFAULT_TARGET_FFA = 8;

const COLORS = {
  background: "#0E0A1F",
  card: "#1B1533",
  cardBorder: "#3A2E66",
  accent: "#8C6BFF",
  accentSoft: "#5B4AA6",
  text: "#F5F3FF",
  subtext: "#A99FD6",
  danger: "#FF6B6B",
  win: "#FFD166",
};

// Couleur de fond distincte pour chaque carte de score
const CARD_COLORS = ["#2A2158", "#1E3A5F", "#1E4B3A", "#4A2140"];

// Les 3 façons de marquer un point sur un battlefield
const ACTIONS = [
  {
    key: "conquer",
    label: "Conquer",
    color: "#E14E2B",
    Icon: (props) => <MaterialCommunityIcons name="sword" {...props} />,
  },
  {
    key: "hold",
    label: "Hold",
    color: "#2E9E5B",
    Icon: (props) => <Ionicons name="shield" {...props} />,
  },
  {
    key: "effect",
    label: "Effect",
    color: "#7B5CFA",
    Icon: (props) => <Ionicons name="sparkles" {...props} />,
  },
];

export default function App() {
  return (
    <SafeAreaProvider>
      <RootApp />
    </SafeAreaProvider>
  );
}

function RootApp() {
  const insets = useSafeAreaInsets();

  const [screen, setScreen] = useState("setup"); // "setup" | "game"
  const [mode, setMode] = useState(2); // 2 ou 4
  const [teamMode, setTeamMode] = useState(false); // en 4 joueurs: équipes de 2 ou FFA
  const [target, setTarget] = useState(String(DEFAULT_TARGET_1V1));
  const [players, setPlayers] = useState([]);
  const [gameTarget, setGameTarget] = useState(8);
  const [history, setHistory] = useState([]); // pile des derniers points marqués, pour annuler

  const isFreeForAll = screen === "game" && mode === 4 && !teamMode;

  // Le mode "chacun pour soi" (4 joueurs) est forcé en paysage.
  // Les autres modes restent libres (portrait ou paysage).
  useEffect(() => {
    async function applyOrientation() {
      try {
        if (isFreeForAll) {
          await ScreenOrientation.lockAsync(
            ScreenOrientation.OrientationLock.LANDSCAPE
          );
        } else {
          await ScreenOrientation.unlockAsync();
        }
      } catch (e) {
        // L'orientation peut ne pas être disponible (web, simulateur, etc.)
      }
    }
    applyOrientation();
    return () => {
      ScreenOrientation.unlockAsync().catch(() => {});
    };
  }, [isFreeForAll]);

  function selectMode(newMode) {
    setMode(newMode);
    const newTeamMode = newMode === 4 ? teamMode : false;
    setTeamMode(newTeamMode);
    setTarget(
      String(
        newMode === 2
          ? DEFAULT_TARGET_1V1
          : newTeamMode
          ? DEFAULT_TARGET_2V2
          : DEFAULT_TARGET_FFA
      )
    );
  }

  function toggleTeamMode(val) {
    setTeamMode(val);
    setTarget(String(val ? DEFAULT_TARGET_2V2 : DEFAULT_TARGET_FFA));
  }

  function startGame() {
    const parsedTarget = parseInt(target, 10);
    if (!parsedTarget || parsedTarget <= 0) {
      Alert.alert("Objectif invalide", "Entre un nombre de points valide.");
      return;
    }

    let initialPlayers;
    if (mode === 4 && teamMode) {
      initialPlayers = [
        { id: "team-1", label: "Équipe 1", score: 0 },
        { id: "team-2", label: "Équipe 2", score: 0 },
      ];
    } else {
      const count = mode;
      initialPlayers = Array.from({ length: count }, (_, i) => ({
        id: `p-${i}`,
        label: `Joueur ${i + 1}`,
        score: 0,
      }));
    }

    setPlayers(initialPlayers);
    setGameTarget(parsedTarget);
    setHistory([]);
    setScreen("game");
  }

  function scorePoint(playerId) {
    setPlayers((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, score: p.score + 1 } : p))
    );
    setHistory((prev) => [...prev, playerId]);
  }

  function undoLast() {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const lastPlayerId = prev[prev.length - 1];
      setPlayers((pPrev) =>
        pPrev.map((p) =>
          p.id === lastPlayerId ? { ...p, score: Math.max(0, p.score - 1) } : p
        )
      );
      return prev.slice(0, -1);
    });
  }

  function resetScores() {
    setPlayers((prev) => prev.map((p) => ({ ...p, score: 0 })));
    setHistory([]);
  }

  function backToSetup() {
    setScreen("setup");
  }

  const winner = players.find((p) => p.score >= gameTarget);
  const safeInsets = {
    paddingTop: insets.top,
    paddingBottom: insets.bottom,
    paddingLeft: insets.left,
    paddingRight: insets.right,
  };

  if (screen === "setup") {
    return (
      <View style={[styles.safe, { paddingTop: insets.top }]}>
        <StatusBar style="light" />
        <ScrollView
          contentContainerStyle={[
            styles.setupContainer,
            { paddingBottom: insets.bottom + 40 },
          ]}
        >
          <Text style={styles.title}>Riftbound Counter</Text>
          <Text style={styles.subtitle}>Compteur de points</Text>

          <Text style={styles.sectionLabel}>Nombre de joueurs</Text>
          <View style={styles.rowButtons}>
            {[2, 4].map((n) => (
              <TouchableOpacity
                key={n}
                style={[styles.choiceButton, mode === n && styles.choiceButtonActive]}
                onPress={() => selectMode(n)}
              >
                <Text
                  style={[styles.choiceButtonText, mode === n && styles.choiceButtonTextActive]}
                >
                  {n} joueurs
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {mode === 4 && (
            <>
              <Text style={styles.sectionLabel}>Format</Text>
              <View style={styles.rowButtons}>
                <TouchableOpacity
                  style={[styles.choiceButton, teamMode && styles.choiceButtonActive]}
                  onPress={() => toggleTeamMode(true)}
                >
                  <Text
                    style={[styles.choiceButtonText, teamMode && styles.choiceButtonTextActive]}
                  >
                    2v2 (par équipe)
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.choiceButton, !teamMode && styles.choiceButtonActive]}
                  onPress={() => toggleTeamMode(false)}
                >
                  <Text
                    style={[styles.choiceButtonText, !teamMode && styles.choiceButtonTextActive]}
                  >
                    Chacun pour soi
                  </Text>
                </TouchableOpacity>
              </View>
              {!teamMode && (
                <Text style={styles.hint}>
                  Ce mode force l'écran en paysage pour que chaque joueur ait son score face à lui.
                </Text>
              )}
            </>
          )}

          <Text style={styles.sectionLabel}>Objectif de points</Text>
          <TextInput
            style={styles.input}
            keyboardType="number-pad"
            value={target}
            onChangeText={setTarget}
            placeholder="8"
            placeholderTextColor={COLORS.subtext}
          />

          <TouchableOpacity style={styles.primaryButton} onPress={startGame}>
            <Text style={styles.primaryButtonText}>Commencer la partie</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  const isTwoScores = players.length === 2;

  return (
    <View style={[styles.safe, safeInsets]}>
      <StatusBar style="light" hidden={isFreeForAll} />

      {winner && (
        <View style={styles.winBanner}>
          <Text style={styles.winBannerText}>🏆 {winner.label} gagne !</Text>
        </View>
      )}

      <View style={styles.scoreArea}>
        {isTwoScores
          ? renderTwoPlayerLayout(players, winner, scorePoint)
          : renderFourCornerLayout(players, winner, scorePoint)}

        <View style={styles.floatingBar} pointerEvents="box-none">
          <View style={styles.floatingBarInner}>
            <TouchableOpacity style={styles.iconButton} onPress={backToSetup}>
              <Ionicons name="settings-outline" size={20} color={COLORS.text} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconButton, history.length === 0 && styles.iconButtonDisabled]}
              onPress={undoLast}
              disabled={history.length === 0}
            >
              <Ionicons name="arrow-undo-outline" size={20} color={COLORS.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={resetScores}>
              <Ionicons name="refresh-outline" size={20} color={COLORS.text} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

// --- Layouts de score ---

function renderTwoPlayerLayout(players, winner, onScore) {
  // 1v1 ou 2v2 : 2 scores, chacun prend 50% de l'espace (haut/bas),
  // le score du haut est retourné pour faire face au joueur d'en face.
  return (
    <View style={styles.column}>
      <View style={styles.flexCell}>
        <ScoreCard
          player={players[0]}
          rotate={180}
          color={CARD_COLORS[0]}
          isWinner={winner?.id === players[0].id}
          onScore={onScore}
        />
      </View>
      <View style={styles.flexCell}>
        <ScoreCard
          player={players[1]}
          rotate={0}
          color={CARD_COLORS[1]}
          isWinner={winner?.id === players[1].id}
          onScore={onScore}
        />
      </View>
    </View>
  );
}

function renderFourCornerLayout(players, winner, onScore) {
  // 4 joueurs "chacun pour soi" : écran forcé en paysage, chaque score
  // prend un coin de l'écran. Colonne de gauche tournée pour faire face
  // aux 2 joueurs assis à gauche, colonne de droite pour ceux de droite.
  return (
    <View style={styles.row}>
      <View style={styles.column}>
        <View style={styles.flexCell}>
          <ScoreCard
            player={players[0]}
            rotate={-180}
            color={CARD_COLORS[0]}
            isWinner={winner?.id === players[0].id}
            onScore={onScore}
          />
        </View>
        <View style={styles.flexCell}>
          <ScoreCard
            player={players[1]}
            rotate={0}
            color={CARD_COLORS[1]}
            isWinner={winner?.id === players[1].id}
            onScore={onScore}
          />
        </View>
      </View>
      <View style={styles.column}>
        <View style={styles.flexCell}>
          <ScoreCard
            player={players[2]}
            rotate={180}
            color={CARD_COLORS[2]}
            isWinner={winner?.id === players[2].id}
            onScore={onScore}
          />
        </View>
        <View style={styles.flexCell}>
          <ScoreCard
            player={players[3]}
            rotate={0}
            color={CARD_COLORS[3]}
            isWinner={winner?.id === players[3].id}
            onScore={onScore}
          />
        </View>
      </View>
    </View>
  );
}

// Calcule une taille proportionnelle à la carte, bornée entre min et max
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function ScoreCard({ player, rotate, color, isWinner, onScore }) {
  const [box, setBox] = useState({ width: 0, height: 0 });

  function handleLayout(e) {
    const { width, height } = e.nativeEvent.layout;
    setBox({ width, height });
  }

  // Les rotations utilisées ici (0/180) ne permutent pas largeur/hauteur,
  // donc la plus petite dimension du conteneur sert de référence d'échelle.
  const minDim = Math.min(box.width, box.height) || 0;
  const fontSize = clamp(minDim * 0.32, 32, 120);
  const scoreMarginBottom = clamp(minDim * 0.05, 6, 20);
  const buttonSize = clamp(minDim * 0.13, 30, 50);
  const iconSize = clamp(buttonSize * 0.42, 14, 22);
  const buttonsGap = clamp(minDim * 0.05, 6, 20);

  return (
    <View
      onLayout={handleLayout}
      style={[
        styles.scoreCard,
        { backgroundColor: color },
        isWinner && styles.scoreCardWinner,
      ]}
    >
      <View style={[styles.scoreCardInner, { transform: [{ rotate: `${rotate}deg` }] }]}>
        <Text style={[styles.scoreValue, { fontSize, marginBottom: scoreMarginBottom }]}>
          {player.score}
        </Text>
        <View style={[styles.actionsRow, { gap: buttonsGap }]}>
          {ACTIONS.map(({ key, color: actionColor, Icon }) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.actionButton,
                {
                  backgroundColor: actionColor,
                  width: buttonSize,
                  height: buttonSize,
                  borderRadius: buttonSize / 2,
                },
              ]}
              onPress={() => onScore(player.id)}
            >
              <Icon size={iconSize} color="#FFFFFF" />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  setupContainer: {
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: COLORS.text,
    textAlign: "center",
    marginTop: 12,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.subtext,
    textAlign: "center",
    marginBottom: 28,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.subtext,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 20,
    marginBottom: 10,
  },
  hint: {
    fontSize: 12,
    color: COLORS.subtext,
    marginTop: 8,
    fontStyle: "italic",
  },
  rowButtons: {
    flexDirection: "row",
    gap: 10,
  },
  choiceButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.card,
    alignItems: "center",
  },
  choiceButtonActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  choiceButtonText: {
    color: COLORS.subtext,
    fontWeight: "700",
  },
  choiceButtonTextActive: {
    color: "#150C33",
  },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: COLORS.text,
    fontSize: 16,
    marginBottom: 10,
  },
  primaryButton: {
    marginTop: 28,
    backgroundColor: COLORS.accent,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#150C33",
    fontWeight: "800",
    fontSize: 16,
  },
  winBanner: {
    marginHorizontal: 18,
    marginTop: 10,
    marginBottom: 6,
    backgroundColor: COLORS.win,
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: "center",
  },
  winBannerText: {
    color: "#241900",
    fontWeight: "800",
    fontSize: 15,
  },
  scoreArea: {
    flex: 1,
    padding: 8,
  },
  column: {
    flex: 1,
    flexDirection: "column",
  },
  row: {
    flex: 1,
    flexDirection: "row",
  },
  flexCell: {
    flex: 1,
  },
  scoreCard: {
    flex: 1,
    margin: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  scoreCardWinner: {
    borderColor: COLORS.win,
    borderWidth: 3,
  },
  scoreCardInner: {
    alignItems: "center",
    justifyContent: "center",
  },
  scoreValue: {
    color: COLORS.text,
    fontWeight: "900",
    textAlign: "center",
  },
  actionsRow: {
    flexDirection: "row",
  },
  actionButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 11,
  },
  floatingBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  floatingBarInner: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "rgba(14,10,31,0.92)",
    borderRadius: 30,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.accentSoft,
  },
  iconButtonDisabled: {
    opacity: 0.35,
  },
});
