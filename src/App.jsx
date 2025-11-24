






import React, { useEffect, useState, useRef } from "react";
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  Button,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Stack,
  IconButton,
} from "@mui/material";
import MicIcon from "@mui/icons-material/Mic";
import StopIcon from "@mui/icons-material/Stop";
import SaveIcon from "@mui/icons-material/Save";
import LanguageIcon from "@mui/icons-material/Language";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";

/* ============================
   Vaibhavi — One-file App.jsx
   5 Cards, per-card mic, wave animation
   Designed for Vite + React
   ============================ */

const theme = createTheme({
  palette: {
    primary: { main: "#0B5FFF" },
    secondary: { main: "#00A676" },
    background: { default: "#F7FAFF" },
  },
  typography: {
    fontFamily: "'Inter', 'Roboto', sans-serif",
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiCard: { styleOverrides: { root: { borderRadius: 12 } } },
  },
});

// 5 questions (as requested)
const QUESTIONS = [
  { key: "name", label: "Aapka naam kya hai?", placeholder: " Speak full name" },
  { key: "village", label: "Aap kis gaon se hain?", placeholder: "Village name" },
  { key: "product", label: "Aap kya banati hain", placeholder: "product name" },
  { key: "group", label: "Group ka naam kya hai?", placeholder: "Group " },
  { key: "phone", label: "Aapka phone number kya hai?", placeholder: "10-digit number" },
];

// language map for STT
const LANG_MAP = {
  hi: "hi-IN",
  bho: "hi-IN", // fallback to hi-IN for Bhojpuri/Awadhi
  awa: "hi-IN",
  en: "en-US",
};

export default function App() {
  const [lang, setLang] = useState("hi");
  const [form, setForm] = useState({
    name: "",
    village: "",
    product: "",
    group: "",
    phone: "",
  });

  const [activeField, setActiveField] = useState(null); // key of current listening field
  const [status, setStatus] = useState("Ready");
  const { transcript, resetTranscript, browserSupportsSpeechRecognition } = useSpeechRecognition();
  const listeningRef = useRef(false);

  // When transcript updates, save to active field
  useEffect(() => {
    if (!transcript || !activeField) return;

    // small sanitization for phone
    let value = transcript.trim();
    if (activeField === "phone") {
      const digits = value.replace(/\D+/g, "");
      if (digits.length >= 10) value = digits;
    }

    setForm((p) => ({ ...p, [activeField]: value }));
    setStatus(`${activeField} filled`);
    // stop listening automatically shortly after capture for better UX
    setTimeout(() => {
      stopListening();
    }, 700);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript]);

  // start listening for a specific field
  const startListeningFor = (fieldKey) => {
    if (!browserSupportsSpeechRecognition) {
      setStatus("Speech Recognition unsupported in this browser");
      return;
    }
    resetTranscript();
    setActiveField(fieldKey);
    setStatus("Preparing to listen...");
    // speak the question using browser TTS for clarity (optional)
    const q = QUESTIONS.find((q) => q.key === fieldKey)?.label ?? "";
    speakText(q);

    // give small delay before starting STT so TTS doesn't get recorded
    setTimeout(() => {
      try {
        SpeechRecognition.startListening({ continuous: false, language: LANG_MAP[lang] });
        listeningRef.current = true;
        setStatus("Listening...");
      } catch (err) {
        console.error(err);
        setStatus("Failed to start listening");
      }
    }, 600);
  };

  const stopListening = () => {
    try {
      SpeechRecognition.stopListening();
    } catch (e) {
      // ignore
    }
    listeningRef.current = false;
    setActiveField(null);
    setStatus("Stopped");
  };

  const speakText = (text) => {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = LANG_MAP[lang] || "hi-IN";
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    } catch (e) {
      // ignore TTS errors
    }
  };

  const saveForm = () => {
    stopListening();
    console.log("Saved form:", form);
    setStatus("Form saved (console)");
    speakText("Form save ho gaya. Dhanyavaad.");
    // In production: POST form to backend here
  };

  if (!browserSupportsSpeechRecognition) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Container sx={{ py: 6 }}>
          <Typography variant="h6" color="error">
            आपका ब्राउज़र Speech Recognition सपोर्ट नहीं करता — Chrome/Edge latest पर कोशिश करें।
          </Typography>
        </Container>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      {/* inline CSS for wave animation */}
      <style>{`
        .wave {
          display: inline-flex;
          gap: 4px;
          align-items: flex-end;
        }
        .wave .bar {
          width: 5px;
          background: linear-gradient(180deg, rgba(11,95,255,0.95), rgba(0,166,118,0.95));
          border-radius: 2px;
          animation: wave 800ms linear infinite;
          opacity: 0.95;
        }
        .wave .bar:nth-child(1) { animation-delay: 0ms; height: 6px; }
        .wave .bar:nth-child(2) { animation-delay: 80ms; height: 10px; }
        .wave .bar:nth-child(3) { animation-delay: 160ms; height: 14px; }
        .wave .bar:nth-child(4) { animation-delay: 240ms; height: 10px; }
        .wave .bar:nth-child(5) { animation-delay: 320ms; height: 6px; }
        @keyframes wave {
          0% { transform: scaleY(0.5); }
          50% { transform: scaleY(1.6); }
          100% { transform: scaleY(0.6); }
        }
        .mic-circle {
          width: 68px;
          height: 68px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 6px 18px rgba(11,95,255,0.12);
        }
      `}</style>

      <AppBar position="static" color="primary">
        <Toolbar>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <LanguageIcon />
            <Typography variant="h6">Vaibhavi — Voice Form</Typography>
          </Box>
          <Box sx={{ flexGrow: 1 }} />
          <FormControl variant="standard" sx={{ minWidth: 160 }}>
            <InputLabel sx={{ color: "white" }}>Language</InputLabel>
            <Select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              sx={{ color: "white", minWidth: 140 }}
            >
              <MenuItem value="hi">हिन्दी</MenuItem>
              <MenuItem value="bho">Bhojpuri</MenuItem>
              <MenuItem value="awa">Awadhi</MenuItem>
              <MenuItem value="en">English</MenuItem>
            </Select>
          </FormControl>
        </Toolbar>
      </AppBar>

      <Container sx={{ py: 4 }}>
      
        <Grid container spacing={3}>
          {QUESTIONS.map((q) => {
            const isActive = activeField === q.key;
            return (
              <Grid item xs={12} sm={6} md={4} key={q.key}>
                <Card sx={{ minHeight: 220, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <CardContent>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                      {q.label}
                    </Typography>

                    <TextField
                      placeholder={q.placeholder}
                      fullWidth
                      value={form[q.key]}
                      onChange={(e) => setForm((p) => ({ ...p, [q.key]: e.target.value }))}
                      InputProps={{
                        readOnly: false,
                      }}
                    />

                    <Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 2 }}>
                      {/* mic button */}
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          ml: -0.5,
                        }}
                      >
                        <Box
                          onClick={() => startListeningFor(q.key)}
                          sx={{
                            cursor: "pointer",
                          }}
                        >
                          <Box
                            className="mic-circle"
                            sx={{
                              bgcolor: isActive ? "primary.main" : "background.paper",
                              color: isActive ? "white" : "primary.main",
                            }}
                          >
                            <IconButton
                              aria-label={`Start mic for ${q.key}`}
                              sx={{ width: 56, height: 56, color: isActive ? "white" : "primary.main" }}
                              onClick={() => startListeningFor(q.key)}
                            >
                              <MicIcon sx={{ fontSize: 30 }} />
                            </IconButton>
                          </Box>
                        </Box>

                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<StopIcon />}
                          onClick={stopListening}
                          disabled={!isActive}
                        >
                          Stop
                        </Button>
                      </Box>

                      {/* wave animation */}
                      <Box sx={{ flexGrow: 1, display: "flex", justifyContent: "flex-end" }}>
                        {isActive ? (
                          <span className="wave" aria-hidden>
                            <span className="bar" />
                            <span className="bar" />
                            <span className="bar" />
                            <span className="bar" />
                            <span className="bar" />
                          </span>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            {status === "Ready" ? "Ready" : ""}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
          <Button variant="contained" startIcon={<SaveIcon />} onClick={saveForm}>
            Save Form
          </Button>

          {/* <Button
            variant="outlined"
            onClick={() => {
              console.log("Form data:", form);
              setStatus("Logged to console");
            }}
          >
            Preview (console)
          </Button> */}

          <Box sx={{ flexGrow: 1 }} />

          <Typography variant="caption" color="text.secondary" sx={{ alignSelf: "center" }}>
            Status: {status}
          </Typography>
        </Stack>
      </Container>

      <Box component="footer" sx={{ py: 3, textAlign: "center", color: "text.secondary" }}>
        Vaibhavi • Voice-first form for rural women
      </Box>
    </ThemeProvider>
  );
}


