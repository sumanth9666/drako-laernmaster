# 🐉 Drako Learnmaster — Day 4 Active Recall Voice Tutor

**Drako Learnmaster** is the Day 4 upgrade of **Dragon Sage**, built for the *Murf AI 10 Days Voice Agents Challenge*.  
It transforms Dragon Sage into a **voice-based active recall learning coach** that explains concepts, quizzes the user, and then asks them to teach the topic back.

The project uses **JSON-based concepts**, **dynamic voice switching**, and **teach-back evaluation** to improve learning through *active recall*.

---

## 🎯 What Makes Drako Learnmaster Unique?

✔ Same calm Dragon Sage personality and UI theme  
✔ Fully **voice-interactive learning**  
✔ Concepts stored and loaded from a **JSON file**  
✔ **Three learning modes**:
| Mode | Purpose | Murf Falcon Voice |
|------|---------|------------------|
| `learn` | Explains concept using summary | Matthew |
| `quiz` | Asks questions based on the concept | Alicia |
| `teach_back` | Learner explains concept back | Ken |

✔ Switch modes anytime by asking  
✔ No numeric grading — only supportive feedback  
✔ Cozy **Dragon Café UI styling** carried from previous days  

---

## 📚 JSON Course Content (Required)

A small JSON file (like `day4_tutor_content.json`) holds the lessons. Example:

```json
[
  {
    "id": "variables",
    "title": "Variables",
    "summary": "Variables store values so you can reuse them later...",
    "sample_question": "What is a variable and why is it useful?"
  },
  {
    "id": "loops",
    "title": "Loops",
    "summary": "Loops let you repeat an action multiple times...",
    "sample_question": "Explain the difference between a for loop and a while loop."
  }
]
