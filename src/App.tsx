import { useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Grid, Line, OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";
import "./index.css";

type Vec3 = [number, number, number];

type Experiment = {
  id: number;
  force: number;
  leverArm: number;
  angle: number;
  torque: number;
};

function Arrow({
  origin,
  direction,
  color,
  headLength = 0.22,
  headWidth = 0.12,
}: {
  origin: Vec3;
  direction: Vec3;
  color: string;
  headLength?: number;
  headWidth?: number;
}) {
  const dir = useMemo(
    () => new THREE.Vector3(...direction),
    [direction]
  );

  const length = dir.length();

  if (length < 0.001) return null;

  const normalized = dir.clone().normalize();

  const quaternion = useMemo(() => {
    const q = new THREE.Quaternion();

    q.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      normalized
    );

    return q;
  }, [normalized]);

  const shaftLength = Math.max(
    length - headLength,
    0.05
  );

  return (
    <group
      position={origin}
      quaternion={quaternion}
    >
      <mesh
        position={[
          0,
          shaftLength / 2,
          0,
        ]}
      >
        <cylinderGeometry
          args={[
            0.025,
            0.025,
            shaftLength,
            16,
          ]}
        />
        <meshStandardMaterial color={color} />
      </mesh>

      <mesh
        position={[
          0,
          shaftLength + headLength / 2,
          0,
        ]}
      >
        <coneGeometry
          args={[
            headWidth,
            headLength,
            20,
          ]}
        />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function VectorLabel({
  position,
  text,
  color,
}: {
  position: Vec3;
  text: string;
  color: string;
}) {
  return (
    <Text
      position={position}
      fontSize={0.24}
      color={color}
      anchorX="center"
      anchorY="middle"
    >
      {text}
    </Text>
  );
}

/* =====================================================
   3D SIMULATION
===================================================== */

function Simulation({
  force,
  leverArm,
  angle,
}: {
  force: number;
  leverArm: number;
  angle: number;
}) {
  const radians =
    THREE.MathUtils.degToRad(angle);

  const rVector: Vec3 = [
    leverArm,
    0,
    0,
  ];

  const forceScale = force / 5;

  const forceVector: Vec3 = [
    forceScale * Math.cos(radians),
    forceScale * Math.sin(radians),
    0,
  ];

  const torque =
    leverArm *
    force *
    Math.sin(radians);

  const torqueScale = Math.min(
    torque / 10,
    2.8
  );

  const torqueVector: Vec3 = [
    0,
    0,
    torqueScale,
  ];

  return (
    <>
      <ambientLight intensity={1.4} />

      <directionalLight
        position={[5, 7, 5]}
        intensity={2}
      />

      <Grid
        args={[12, 12]}
        cellSize={0.5}
        cellThickness={0.5}
        sectionSize={2}
        sectionThickness={1}
        fadeDistance={18}
        fadeStrength={1}
        infiniteGrid
      />

      <Line
        points={[
          [-5, 0, 0],
          [5, 0, 0],
        ]}
        color="#64748b"
        lineWidth={1}
      />

      <Line
        points={[
          [0, -4, 0],
          [0, 4, 0],
        ]}
        color="#64748b"
        lineWidth={1}
      />

      <Line
        points={[
          [0, 0, -4],
          [0, 0, 4],
        ]}
        color="#64748b"
        lineWidth={1}
      />

      {/* Pivot */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry
          args={[0.16, 32, 32]}
        />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>

      {/* Position vector */}
      <Arrow
        origin={[0, 0, 0]}
        direction={rVector}
        color="#38bdf8"
      />

      <VectorLabel
        position={[
          leverArm / 2,
          -0.28,
          0,
        ]}
        text="r"
        color="#38bdf8"
      />

      {/* Force vector */}
      <Arrow
        origin={[leverArm, 0, 0]}
        direction={forceVector}
        color="#f97316"
      />

      <VectorLabel
        position={[
          leverArm +
            forceVector[0] / 2,
          forceVector[1] / 2 + 0.28,
          0,
        ]}
        text="F"
        color="#f97316"
      />

      {/* Torque vector */}
      {torque > 0.01 && (
        <>
          <Arrow
            origin={[0, 0, 0]}
            direction={torqueVector}
            color="#a855f7"
            headLength={0.28}
            headWidth={0.16}
          />

          <VectorLabel
            position={[
              0,
              0,
              torqueScale + 0.35,
            ]}
            text="τ"
            color="#a855f7"
          />
        </>
      )}

      {/* Force application point */}
      <mesh
        position={[
          leverArm,
          0,
          0,
        ]}
      >
        <sphereGeometry
          args={[0.12, 24, 24]}
        />
        <meshStandardMaterial color="#f97316" />
      </mesh>

      <OrbitControls
        enableDamping
        dampingFactor={0.08}
        minDistance={4}
        maxDistance={14}
      />
    </>
  );
}

/* =====================================================
   TORQUE GRAPH
===================================================== */

function TorqueGraph({
  force,
  leverArm,
  currentAngle,
}: {
  force: number;
  leverArm: number;
  currentAngle: number;
}) {
  const width = 440;
  const height = 150;
  const padding = 28;

  const points = Array.from(
    { length: 91 },
    (_, i) => {
      const theta = i * 2;

      const torque =
        leverArm *
        force *
        Math.sin(
          THREE.MathUtils.degToRad(theta)
        );

      const x =
        padding +
        (theta / 180) *
          (width - padding * 2);

      const maxTorque =
        leverArm * force;

      const y =
        height -
        padding -
        (torque /
          Math.max(maxTorque, 1)) *
          (height - padding * 2);

      return `${x},${y}`;
    }
  ).join(" ");

  const currentTorque =
    leverArm *
    force *
    Math.sin(
      THREE.MathUtils.degToRad(
        currentAngle
      )
    );

  const currentX =
    padding +
    (currentAngle / 180) *
      (width - padding * 2);

  const maxTorque =
    leverArm * force;

  const currentY =
    height -
    padding -
    (currentTorque /
      Math.max(maxTorque, 1)) *
      (height - padding * 2);

  return (
    <div className="graph-card">
      <div className="graph-title">
        Torque vs Angle
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="torque-graph"
      >
        <line
          x1={padding}
          y1={height - padding}
          x2={width - padding}
          y2={height - padding}
          stroke="#64748b"
        />

        <line
          x1={padding}
          y1={padding}
          x2={padding}
          y2={height - padding}
          stroke="#64748b"
        />

        <polyline
          points={points}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="3"
        />

        <circle
          cx={currentX}
          cy={currentY}
          r="6"
          fill="#f97316"
        />

        <text
          x={padding}
          y={height - 8}
          fontSize="11"
          fill="#94a3b8"
        >
          0°
        </text>

        <text
          x={width / 2}
          y={height - 8}
          fontSize="11"
          fill="#94a3b8"
          textAnchor="middle"
        >
          90°
        </text>

        <text
          x={width - padding}
          y={height - 8}
          fontSize="11"
          fill="#94a3b8"
          textAnchor="end"
        >
          180°
        </text>
      </svg>
    </div>
  );
}

/* =====================================================
   PREDICTION LAB
===================================================== */

function PredictionChallenge({
  angle,
  setAngle,
  onComplete,
}: {
  angle: number;
  setAngle: (value: number) => void;
  onComplete: (correct: boolean) => void;
}) {
  const [prediction, setPrediction] =
    useState<
      "zero" | "small" | "maximum" | null
    >(null);

  const [revealed, setRevealed] =
    useState(false);

  const correctAnswer =
    angle === 0 || angle === 180
      ? "zero"
      : angle === 90
        ? "maximum"
        : "small";

  const submitPrediction = () => {
    if (!prediction) return;

    setRevealed(true);

    onComplete(
      prediction === correctAnswer
    );
  };

  const resetChallenge = () => {
    setPrediction(null);
    setRevealed(false);
  };

  const generateScenario = () => {
    const scenarios = [
      0,
      30,
      60,
      90,
      120,
      150,
      180,
    ];

    const next =
      scenarios[
        Math.floor(
          Math.random() *
            scenarios.length
        )
      ];

    setAngle(next);
    resetChallenge();
  };

  return (
    <div className="challenge-card">
      <div className="challenge-header">
        <div>
          <div className="section-label">
            PREDICTION LAB
          </div>

          <h3>
            Can you predict the torque?
          </h3>
        </div>

        <div className="challenge-icon">
          ?
        </div>
      </div>

      <p className="challenge-question">
        Keep <strong>r</strong> and{" "}
        <strong>F</strong> fixed. What happens
        to torque at{" "}
        <strong>{angle}°</strong>?
      </p>

      <div className="prediction-options">
        {[
          ["zero", "Zero", "τ = 0"],
          [
            "small",
            "Small",
            "0 < τ < maximum",
          ],
          [
            "maximum",
            "Maximum",
            "τ = rF",
          ],
        ].map(
          ([value, label, formula]) => (
            <button
              key={value}
              className={`prediction-option ${
                prediction === value
                  ? "selected"
                  : ""
              }`}
              onClick={() =>
                setPrediction(
                  value as
                    | "zero"
                    | "small"
                    | "maximum"
                )
              }
            >
              <strong>{label}</strong>
              <span>{formula}</span>
            </button>
          )
        )}
      </div>

      <div className="challenge-actions">
        <button
          className="reveal-button"
          onClick={submitPrediction}
          disabled={!prediction}
        >
          Reveal Answer
        </button>

        <button
          className="scenario-button"
          onClick={generateScenario}
        >
          New Scenario
        </button>
      </div>

      {revealed && (
        <div
          className={`feedback ${
            prediction === correctAnswer
              ? "correct"
              : "incorrect"
          }`}
        >
          <strong>
            {prediction === correctAnswer
              ? "✓ Correct!"
              : "Not quite — let's see why."}
          </strong>

          <p>
            At <strong>{angle}°</strong>,{" "}
            τ = rF sin({angle}°).

            {correctAnswer === "zero" &&
              " Since sin(0°) and sin(180°) are zero, torque is zero."}

            {correctAnswer === "maximum" &&
              " Since sin(90°) = 1, torque reaches its maximum value."}

            {correctAnswer === "small" &&
              " The sine value is between 0 and 1, so torque is between zero and its maximum."}
          </p>
        </div>
      )}
    </div>
  );
}

/* =====================================================
   EXPERIMENT HISTORY
===================================================== */

function ExperimentHistory({
  experiments,
  onClear,
}: {
  experiments: Experiment[];
  onClear: () => void;
}) {
  if (experiments.length === 0) {
    return (
      <section className="challenge-card">
        <div className="section-label">
          EXPERIMENT LOG
        </div>

        <h3>
          Build your own physics evidence
        </h3>

        <p className="challenge-question">
          Change the force, lever arm, or angle
          above and record a trial. Your
          experiments will appear here.
        </p>

        <div className="insight-highlight">
          🔬 <strong>Try it:</strong> Record
          trials at 30°, 60°, and 90° to
          discover where torque becomes maximum.
        </div>
      </section>
    );
  }

  const first = experiments[0];
  const latest =
    experiments[experiments.length - 1];

  const torqueChange =
    latest.torque - first.torque;

  return (
    <section className="challenge-card">
      <div className="challenge-header">
        <div>
          <div className="section-label">
            EXPERIMENT LOG
          </div>

          <h3>
            Your Physics Evidence
          </h3>
        </div>

        <button
          className="scenario-button"
          onClick={onClear}
        >
          Clear
        </button>
      </div>

      <div className="prediction-options">
        <div className="prediction-option">
          <strong>
            {experiments.length}
          </strong>
          <span>Trials recorded</span>
        </div>

        <div className="prediction-option">
          <strong>
            {Math.max(
              ...experiments.map(
                (e) => e.torque
              )
            ).toFixed(2)}{" "}
            N·m
          </strong>
          <span>Highest torque</span>
        </div>

        <div className="prediction-option">
          <strong>
            {torqueChange >= 0
              ? "+"
              : ""}
            {torqueChange.toFixed(2)}
          </strong>
          <span>Change from first</span>
        </div>
      </div>

      <div
        style={{
          overflowX: "auto",
          marginTop: "20px",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "14px",
          }}
        >
          <thead>
            <tr>
              <th style={tableHeader}>
                Trial
              </th>
              <th style={tableHeader}>
                Force
              </th>
              <th style={tableHeader}>
                r
              </th>
              <th style={tableHeader}>
                θ
              </th>
              <th style={tableHeader}>
                Torque
              </th>
            </tr>
          </thead>

          <tbody>
            {experiments.map((experiment) => (
              <tr key={experiment.id}>
                <td style={tableCell}>
                  #{String(
                    experiment.id
                  ).padStart(2, "0")}
                </td>

                <td style={tableCell}>
                  {experiment.force} N
                </td>

                <td style={tableCell}>
                  {experiment.leverArm.toFixed(
                    1
                  )}{" "}
                  m
                </td>

                <td style={tableCell}>
                  {experiment.angle}°
                </td>

                <td
                  style={{
                    ...tableCell,
                    fontWeight: 700,
                  }}
                >
                  {experiment.torque.toFixed(
                    2
                  )}{" "}
                  N·m
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        className="insight-highlight"
        style={{ marginTop: "20px" }}
      >
        💡 <strong>Pattern to notice:</strong>{" "}
        Torque depends on the angle through
        sin(θ). At 90°, the sine term reaches
        1, producing the maximum torque for
        fixed r and F.
      </div>
    </section>
  );
}

const tableHeader: React.CSSProperties = {
  textAlign: "left",
  padding: "10px",
  borderBottom:
    "1px solid rgba(148,163,184,0.25)",
  color: "#38bdf8",
};

const tableCell: React.CSSProperties = {
  textAlign: "left",
  padding: "10px",
  borderBottom:
    "1px solid rgba(148,163,184,0.12)",
  color: "#cbd5e1",
};

/* =====================================================
   MAIN APP
===================================================== */

function App() {
  const [force, setForce] =
    useState(10);

  const [leverArm, setLeverArm] =
    useState(2);

  const [angle, setAngle] =
    useState(90);

  const [isAnimating, setIsAnimating] =
    useState(false);

  const [experiments, setExperiments] =
    useState<Experiment[]>([]);

  const [challengeScore, setChallengeScore] =
    useState(0);

  const [challengeAttempts, setChallengeAttempts] =
    useState(0);

  useEffect(() => {
    if (!isAnimating) return;

    const interval =
      window.setInterval(() => {
        setAngle((previous) => {
          const next = previous + 2;

          if (next >= 180) {
            setIsAnimating(false);
            return 180;
          }

          return next;
        });
      }, 45);

    return () => {
      window.clearInterval(interval);
    };
  }, [isAnimating]);

  const radians =
    THREE.MathUtils.degToRad(angle);

  const torque =
    leverArm *
    force *
    Math.sin(radians);

  const recordExperiment = () => {
    const experiment: Experiment = {
      id:
        experiments.length + 1,
      force,
      leverArm,
      angle,
      torque,
    };

    setExperiments((previous) => [
      ...previous,
      experiment,
    ]);
  };

  const reset = () => {
    setIsAnimating(false);
    setForce(10);
    setLeverArm(2);
    setAngle(90);
  };

  const challenge = () => {
    setIsAnimating(false);
    setForce(10);
    setLeverArm(2);
    setAngle(90);
  };

  const startAnimation = () => {
    if (angle >= 180) {
      setAngle(0);
    }

    setIsAnimating(true);
  };

  const handleChallengeComplete = (
    correct: boolean
  ) => {
    setChallengeAttempts(
      (previous) => previous + 1
    );

    if (correct) {
      setChallengeScore(
        (previous) => previous + 1
      );
    }
  };

  const progress =
    Math.min(
      100,
      25 +
        (experiments.length > 0
          ? 25
          : 0) +
        (challengeAttempts > 0
          ? 25
          : 0) +
        (challengeScore > 0
          ? 25
          : 0)
    );

  return (
    <main className="app">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="topbar">
        <div>
          <div className="brand">
            TorqueLab <span>3D</span>
          </div>

          <div className="subtitle">
            Interactive Vector Cross-Product &
            Torque Simulator
          </div>
        </div>

        <div className="topic-badge">
          Class 11 / 12 Physics
        </div>
      </header>

      {/* =================================================
          LEARNING PROGRESS
      ================================================= */}

      <section
        className="challenge-card"
        style={{
          marginBottom: "18px",
        }}
      >
        <div className="challenge-header">
          <div>
            <div className="section-label">
              LEARNING PROGRESS
            </div>

            <h3>
              Explore → Experiment → Predict → Test
            </h3>
          </div>

          <div
            style={{
              fontSize: "20px",
              fontWeight: 800,
              color: "#38bdf8",
            }}
          >
            {progress}%
          </div>
        </div>

        <div
          style={{
            height: "8px",
            borderRadius: "999px",
            background:
              "rgba(148,163,184,0.15)",
            overflow: "hidden",
            marginTop: "14px",
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: "100%",
              borderRadius: "999px",
              background:
                "linear-gradient(90deg,#38bdf8,#a855f7)",
              transition:
                "width 0.4s ease",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent:
              "space-between",
            gap: "12px",
            flexWrap: "wrap",
            marginTop: "14px",
            fontSize: "13px",
          }}
        >
          <span>
            ✓ Explore simulation
          </span>

          <span>
            {experiments.length > 0
              ? "✓ Experiment recorded"
              : "○ Record an experiment"}
          </span>

          <span>
            {challengeAttempts > 0
              ? "✓ Prediction attempted"
              : "○ Make a prediction"}
          </span>

          <span>
            {challengeScore > 0
              ? `✓ ${challengeScore} correct`
              : "○ Discover the Aha!"}
          </span>
        </div>
      </section>

      {/* =================================================
          MAIN SIMULATION
      ================================================= */}

      <section className="content">

        {/* 3D VIEW */}

        <div className="simulation-card">

          <div className="simulation-header">

            <div>
              <h2>
                3D Torque Visualization
              </h2>

              <p>
                Rotate the scene to explore
                the relationship between
                force, angle and torque.
              </p>
            </div>

            <div className="legend">

              <span>
                <i className="dot r-dot" />
                r
              </span>

              <span>
                <i className="dot f-dot" />
                F
              </span>

              <span>
                <i className="dot t-dot" />
                τ
              </span>

            </div>

          </div>

          <div className="canvas-wrapper">

            <Canvas
              camera={{
                position: [5, 4, 6],
                fov: 50,
              }}
            >
              <Simulation
                force={force}
                leverArm={leverArm}
                angle={angle}
              />
            </Canvas>

          </div>
        </div>

        {/* =================================================
            CONTROL PANEL
        ================================================= */}

        <aside className="control-panel">

          <div className="panel-section">

            <div className="section-label">
              SIMULATION CONTROLS
            </div>

            {/* FORCE */}

            <label className="control">

              <div className="control-top">

                <span>
                  Force magnitude
                </span>

                <strong>
                  {force} N
                </strong>

              </div>

              <input
                type="range"
                min="1"
                max="20"
                step="1"
                value={force}
                onChange={(e) =>
                  setForce(
                    Number(
                      e.target.value
                    )
                  )
                }
              />

            </label>

            {/* LEVER ARM */}

            <label className="control">

              <div className="control-top">

                <span>
                  Lever arm
                </span>

                <strong>
                  {leverArm.toFixed(1)} m
                </strong>

              </div>

              <input
                type="range"
                min="0.5"
                max="4"
                step="0.1"
                value={leverArm}
                onChange={(e) =>
                  setLeverArm(
                    Number(
                      e.target.value
                    )
                  )
                }
              />

            </label>

            {/* ANGLE */}

            <label className="control">

              <div className="control-top">

                <span>
                  Force angle θ
                </span>

                <strong>
                  {angle}°
                </strong>

              </div>

              <input
                type="range"
                min="0"
                max="180"
                step="1"
                value={angle}
                onChange={(e) => {
                  setIsAnimating(false);

                  setAngle(
                    Number(
                      e.target.value
                    )
                  );
                }}
              />

            </label>

          </div>

          {/* TORQUE */}

          <div className="equation-card">

            <div className="equation-label">
              TORQUE MAGNITUDE
            </div>

            <div className="equation">
              τ = rF sin(θ)
            </div>

            <div className="calculation">
              {leverArm.toFixed(1)} ×{" "}
              {force} × sin({angle}°)
            </div>

            <div className="torque-value">
              {torque.toFixed(2)}
              <span> N·m</span>
            </div>

          </div>

          {/* AHA MOMENT */}

          <div className="insight-card">

            <div className="insight-title">
              💡 Aha! Moment
            </div>

            <p>
              Torque is not determined by
              force alone. The angle between{" "}
              <strong>r</strong> and{" "}
              <strong>F</strong> matters.
            </p>

            <div
              className={`insight-highlight ${
                angle === 90
                  ? "maximum-highlight"
                  : ""
              }`}
            >
              {angle === 90 ? (
                <>
                  ⚡{" "}
                  <strong>
                    MAXIMUM TORQUE!
                  </strong>

                  <br />

                  At 90°, sin(θ) = 1.
                </>
              ) : (
                <>
                  Maximum torque occurs at{" "}
                  <strong>90°</strong>.
                </>
              )}
            </div>

            <button
              className="challenge-button"
              onClick={challenge}
            >
              TRY 90° MAXIMUM
            </button>

          </div>

          {/* RECORD EXPERIMENT */}

          <button
            className="challenge-button"
            onClick={recordExperiment}
            style={{
              marginTop: "10px",
            }}
          >
            ＋ RECORD THIS EXPERIMENT
          </button>

          {/* ANIMATION + RESET */}

          <div className="simulation-actions">

            <button
              className="animate-button"
              onClick={startAnimation}
            >
              {isAnimating
                ? "⏸ Animating..."
                : "▶ Animate Torque"}
            </button>

            <button
              className="reset-button"
              onClick={reset}
            >
              Reset Simulation
            </button>

          </div>

        </aside>
      </section>

      {/* =================================================
          GRAPH + RIGHT HAND RULE
      ================================================= */}

      <section className="bottom-grid">

        <TorqueGraph
          force={force}
          leverArm={leverArm}
          currentAngle={angle}
        />

        <div className="concept-card">

          <div className="graph-title">
            Right-Hand Rule
          </div>

          <div className="rule-visual">

            <div className="rule-vector r-rule">
              <span>r</span>
              <div />
            </div>

            <div className="rule-cross">
              ×
            </div>

            <div className="rule-vector f-rule">
              <span>F</span>
              <div />
            </div>

            <div className="rule-equals">
              =
            </div>

            <div className="rule-vector tau-rule">
              <span>τ</span>
              <div />
            </div>

          </div>

          <div className="rule-equation">
            <strong>
              r × F = τ
            </strong>
          </div>

          <p className="rule-description">
            The torque vector points
            perpendicular to the plane
            formed by the position vector{" "}
            <strong>r</strong> and force
            vector <strong>F</strong>.
          </p>

          <div className="rule-steps">

            <div>
              <span>1</span>
              Point your fingers along{" "}
              <strong>r</strong>.
            </div>

            <div>
              <span>2</span>
              Curl them toward{" "}
              <strong>F</strong>.
            </div>

            <div>
              <span>3</span>
              Your thumb points in the
              direction of <strong>τ</strong>.
            </div>

          </div>

        </div>

      </section>

      {/* =================================================
          PREDICTION LAB
      ================================================= */}

      <PredictionChallenge
        angle={angle}
        setAngle={(value) => {
          setIsAnimating(false);
          setAngle(value);
        }}
        onComplete={
          handleChallengeComplete
        }
      />

      {/* =================================================
          EXPERIMENT HISTORY
      ================================================= */}

      <ExperimentHistory
        experiments={experiments}
        onClear={() =>
          setExperiments([])
        }
      />

    </main>
  );
}

export default App;