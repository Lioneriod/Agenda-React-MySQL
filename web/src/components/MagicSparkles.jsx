// Little stars twinkling in the background, only for the magic.
// They stay near the sides, so they don't fight with the cards
const sparkles = [
  { icon: "✨", top: "8%", left: "4%", delay: "0s" },
  { icon: "⭐", top: "22%", left: "94%", delay: "1.2s" },
  { icon: "💫", top: "52%", left: "2%", delay: "2.1s" },
  { icon: "✨", top: "70%", left: "96%", delay: "0.6s" },
  { icon: "🌟", top: "88%", left: "2%", delay: "1.8s" },
  { icon: "✨", top: "40%", left: "90%", delay: "2.6s" },
];

function MagicSparkles() {
  return (
    <div id="sparkleLayer" aria-hidden="true">
      {sparkles.map((sparkle, index) => (
        <span
          key={index}
          className="sparkle"
          style={{
            top: sparkle.top,
            left: sparkle.left,
            animationDelay: sparkle.delay,
          }}
        >
          {sparkle.icon}
        </span>
      ))}
    </div>
  );
}

export default MagicSparkles;
