import { memo } from "react";
import { type JackpotStyle } from "./shared";

// Transparent layers cut from image-chat.png. Keep the masks off the render
// path and the moving parts separate, especially at the overlapping joints.
function Art({ name }: { name: string }) {
  return <img className={`jp-${name}`} src={`/jackpot/${name}.webp`} alt="" draggable={false} />;
}

const sparks = Array.from({ length: 52 }, (_, i) => (
  <i key={i} style={{
    left: `${(i * 37) % 100}%`,
    top: `${(i * 71) % 100}%`,
    animationDelay: `-${(i * 0.73) % 6}s`,
    animationDuration: `${2 + (i % 5) * 0.62}s`,
  }} />
));

function Sky() {
  return (
    <div className="jp-heavens">
      <div className="jp-sparks">{sparks}</div>
      <div className="jp-salute">
        <Art name="firework" />
        <Art name="firework" />
        <Art name="firework" />
        <Art name="firework" />
      </div>
      <Art name="sign" />
      <Art name="wisp" />
      <Art name="wisp" />
      <Art name="sage-blue" />
      <Art name="sage-gold" />
      <Art name="cloud" />
      <Art name="cloud" />
      <div className="jp-crown">
        <Art name="aureole" />
        <Art name="lotus" />
      </div>
      <div className="jp-serpent">
        <Art name="plume" />
        <Art name="dragon" />
      </div>
      <div className="jp-choir">
        {["buddha", "heart", "budai", "muse"].map((name) => (
          <div key={name} className="jp-saint">
            <Art name={name} />
          </div>
        ))}
      </div>
    </div>
  );
}

const coinCount = 44;

// Each track has the full fountain's dimensions. Percentage translations
// therefore stay registered to the mouth and heap across viewport changes.
function Fountain({ right }: { right: boolean }) {
  return (
    <div className="jp-fountain" data-side={right ? "right" : "left"}>
      <Art name="curtain" />
      <Art name="frog" />
      <div className="jp-stream">
        {Array.from({ length: coinCount }, (_, index) => {
          const i = index + (right ? 11 : 0);
          const style: JackpotStyle = {
            "--jp-drift": `calc(${(i * 31) % 52 - 41}% - var(--offset))`,
            "--jp-phase": `-${(i * 293) % 812}ms`,
            "--jp-size": `${0.58 + ((i * 43) % 60) / 100}`,
            "--jp-spin": `${(i % 2 ? 1 : -1) * 360}deg`,
            animationDelay: `-${((index + (right ? 0.5 : 0)) * 2) / coinCount}s`,
          };
          return <i key={i} style={style} />;
        })}
      </div>
      <Art name="stacks" />
      <Art name="pool" />
    </div>
  );
}

export const Pantheon = memo(function Pantheon() {
  return (
    <div className="jp-pantheon" aria-hidden="true">
      <Sky />
      <Fountain right={false} />
      <Fountain right />
      <div className="jp-treasure">
        <Art name="fortune" />
        <div className="jp-beast"><Art name="lion" /><Art name="mane" /></div>
        <div className="jp-beast">
          <Art name="tail" />
          <Art name="stride" />
          <Art name="tiger" />
        </div>
        <div className="jp-beast"><Art name="paw" /><Art name="cat" /></div>
      </div>
    </div>
  );
});
