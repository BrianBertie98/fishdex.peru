"use client";

const bubbles = Array.from({ length: 18 }, (_, index) => ({
  id: index,
  size: 18 + ((index * 9) % 34),
  left: `${(index * 11) % 100}%`,
  duration: 12 + (index % 6) * 2.5,
  delay: (index % 7) * -1.8
}));

const swimmers = [
  {
    id: "shoal-a",
    top: "12%",
    size: 52,
    duration: 24,
    delay: -4,
    color: "rgba(125, 232, 255, 0.28)",
    reverse: false
  },
  {
    id: "shoal-b",
    top: "32%",
    size: 38,
    duration: 20,
    delay: -9,
    color: "rgba(160, 240, 255, 0.18)",
    reverse: true
  },
  {
    id: "shoal-c",
    top: "68%",
    size: 70,
    duration: 28,
    delay: -14,
    color: "rgba(95, 209, 207, 0.2)",
    reverse: false
  }
] as const;

function FishSilhouette({ color }: { color: string }) {
  return (
    <svg fill="none" viewBox="0 0 120 60" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M18 30C31 12 53 8 75 15L108 5L101 21L118 30L101 39L108 55L75 45C53 52 31 48 18 30Z"
        fill={color}
      />
      <circle cx="39" cy="25" r="3" fill="rgba(255,255,255,0.7)" />
    </svg>
  );
}

export function AquariumBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(125,232,255,0.14),transparent_36%),linear-gradient(180deg,#020b18_0%,#041e3a_45%,#07274d_100%)]" />
      <div className="caustic-layer absolute inset-0 opacity-80" />

      {bubbles.map((bubble) => (
        <span
          key={bubble.id}
          className="bubble-particle absolute bottom-[-80px] rounded-full border border-cyan-200/20 bg-[radial-gradient(circle_at_35%_35%,rgba(255,255,255,0.35),rgba(120,200,255,0.05))]"
          style={{
            width: bubble.size,
            height: bubble.size,
            left: bubble.left,
            animationDuration: `${bubble.duration}s`,
            animationDelay: `${bubble.delay}s`
          }}
        />
      ))}

      {swimmers.map((swimmer) => (
        <span
          key={swimmer.id}
          className={swimmer.reverse ? "swimmer reverse" : "swimmer"}
          style={{
            top: swimmer.top,
            width: swimmer.size,
            animationDuration: `${swimmer.duration}s`,
            animationDelay: `${swimmer.delay}s`
          }}
        >
          <FishSilhouette color={swimmer.color} />
        </span>
      ))}
    </div>
  );
}
