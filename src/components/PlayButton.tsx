import { useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import sound from '@/assets/ambient.mp3';
export function PlayButton() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const request = useRef(0);
  async function toggle() {
    const player = audio.current!;
    const id = ++request.current;
    setError(false);
    if (!player.paused) {
      player.pause();
      return;
    }
    player.volume = 0.35;
    try {
      await player.play();
    } catch {
      if (id === request.current) setError(true);
    }
  }
  return (
    <>
      <audio
        ref={audio}
        src={sound}
        loop
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setError(true);
          setPlaying(false);
        }}
      />
      <button className="listen" onClick={toggle}>
        {playing ? <Pause /> : <Play />}
        {playing ? 'Pause' : 'Listen'}
      </button>
      {playing && (
        <button
          className="silence"
          aria-label="Pause ambience"
          onClick={toggle}
        >
          <Pause size={16} />
        </button>
      )}
      <span role="status">{error ? 'Audio unavailable. Try again.' : ''}</span>
    </>
  );
}
