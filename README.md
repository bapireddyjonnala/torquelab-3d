# TorqueLab 3D ⚡

### Interactive Vector Cross-Product & Torque Simulator

TorqueLab 3D is an interactive physics learning experience designed to help Class 11/12 students understand **torque as a vector cross-product** through visual experimentation rather than memorization.

## 🚀 Live Demo

Add your deployed Vercel URL here:

https://YOUR-VERCEL-URL.vercel.app

## 💻 GitHub

Add your GitHub repository URL here.

## 🎯 Problem & Targeted Misconception

A common misconception when learning torque is:

> "More force always means more torque."

Students may understand the equation `τ = rF sin(θ)` mathematically but struggle to understand why the **angle between the position vector and force vector** changes the torque.

TorqueLab addresses this by allowing students to directly manipulate:

- Force magnitude `F`
- Lever arm `r`
- Force angle `θ`

The resulting torque updates immediately in both the numerical calculation and visual simulation.

## 💡 The "Aha!" Moment

The central discovery is:

**Maximum torque occurs when the force is perpendicular to the lever arm (θ = 90°).**

Instead of simply stating this fact, TorqueLab encourages students to experiment with different angles and observe the relationship:

`τ = rF sin(θ)`

At:

- `θ = 0°` → torque = 0
- `θ = 90°` → maximum torque
- `θ = 180°` → torque = 0

The Prediction Lab asks the learner to predict the outcome before revealing the explanation, encouraging conceptual reasoning.

## 🔬 Interactive Experimentation

TorqueLab includes an experiment log where learners can record different combinations of:

- Force
- Lever arm
- Angle
- Torque

This allows students to compare trials and identify patterns from their own experimental evidence.

## 🧠 Learning Flow

The experience follows:

**Explore → Experiment → Predict → Discover → Test**

### Explore
Manipulate the 3D simulation and observe the force, position and torque vectors.

### Experiment
Change the physical parameters and record trials.

### Predict
Answer a prediction challenge before revealing the result.

### Discover
Use the torque graph and experiment history to identify patterns.

### Test
Validate understanding through the knowledge check.

## 📐 Physics & Mathematical Rigor

Torque magnitude is calculated using:

`τ = rF sin(θ)`

The simulation also represents the vector relationship:

`τ⃗ = r⃗ × F⃗`

The Right-Hand Rule section explains the direction of the torque vector relative to the position and force vectors.

The Torque vs Angle graph visualizes the sinusoidal relationship between angle and torque.

## 🛠️ Technology Stack

- React
- TypeScript
- Vite
- Three.js
- React Three Fiber
- React Three Drei
- CSS
- SVG-based data visualization

## ✨ Key Features

- Interactive 3D torque visualization
- Real-time force, lever-arm and angle controls
- Live torque calculation
- Torque vs Angle graph
- Right-Hand Rule visualization
- Animated torque exploration
- Prediction Lab
- Experiment history
- Learning progress indicator
- Knowledge Check
- Responsive interface

## 🤖 AI Usage & Critical Thinking

AI tools were used during development for:

- Initial UI and component ideation
- Exploring approaches for the 3D visualization
- Generating and refining implementation ideas
- Debugging development issues
- Improving explanations and interaction design

AI-generated suggestions were not accepted blindly.

The implementation was manually reviewed against the physics equation and expected behavior. In particular, the torque calculation was validated using:

`τ = rF sin(θ)`

Different values of force, lever arm and angle were tested to verify that the numerical result and visual representation remained consistent.

The final interaction design was refined to focus on the targeted misconception and the required learning outcome rather than adding unnecessary AI-generated features.

## 🎓 Why This Design?

A static formula can tell a student that torque depends on `sin(θ)`, but it does not necessarily create intuition.

TorqueLab makes the relationship observable:

**Change → Observe → Predict → Explain → Verify**

The goal is to turn an abstract vector concept into something the learner can investigate experimentally.

## 📦 Running Locally

Clone the repository and install dependencies:

```bash
npm install
