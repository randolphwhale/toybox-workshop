from takes import *
from strings_keys import CELESTA
# The first four successor sounds (w approved the catalogue, 1 Jan 2027): footsteps and landings on six kinds of ground, the jump, the coin.
# One clean sound each, understated. Every take is as loud to the ear as the next (A-weighted energy 0.01 times `vol` in src/audio/recorded.js).

# kind of ground: recording, where each step begins, treble turned down above, and rumble below (Hz)
STEPS = {
  'grass': (580699, [8.585, 14.437, 7.209, 3.133, 5.877, 10.626], 3800, 350),
  'earth': (545511, [2.035, 0.050, 6.026, 4.046, 2.330, 4.250], 2600, 150),
  'stone': (757207, [1.816, 0.594, 2.998, 3.572, 1.232, 2.415], 3000, 200),
  'wood': (764473, [16.148, 0.908, 9.668, 10.317, 17.485, 10.925], 2600, 110),
  'metal': (749712, [11.803, 3.976, 4.610, 3.382, 9.059, 10.491], 2400, 150),
  'snow': (757206, [51.777, 73.688, 49.208, 52.900, 30.615, 57.709], 3400, 350),
}
def heard(x):
  """as the ear weighs it (A curve), for comparing loudness"""
  f = np.fft.rfftfreq(len(x), 1 / SR); q = np.maximum(f, 1) ** 2
  return np.fft.irfft(np.fft.rfft(x) * 1.2589 * 12194 ** 2 * q * q / ((q + 20.6 ** 2) * np.sqrt((q + 107.7 ** 2) * (q + 737.9 ** 2)) * (q + 12194 ** 2)), len(x))
def soften(x, top): q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (q / top) ** 4), len(x))
def tame(x, most=2.6): e = level(x, 882) * most + 1e-6; return e * np.tanh(x / e)  # single spikes, which click, brought down to the loudness round them
def edges(x, rise, secs, tail):
  """begins over `rise` seconds, full for a third of `secs`, then a tenth as loud every `tail` seconds, silent at the end"""
  x = np.r_[x, np.zeros(max(0, int(secs * SR) - len(x)))][:int(secs * SR)]; t = np.arange(len(x)) / SR; x = x * 10 ** (-np.maximum(t - secs / 3, 0) / tail)
  n = int(rise * SR); x[:n] *= np.sin(np.linspace(0, np.pi / 2, n)) ** 2; n = len(x) // 4; x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2; return x
def speed(x, r):
  """played r times as fast; r may be a curve"""
  r = np.broadcast_to(r, len(x)) if np.ndim(r) == 0 else r; at = np.cumsum(r); at = at[at < len(x) - 1]; return np.interp(at, np.arange(len(x)), x)
def add(out, x, kind, f=1):
  out.put(x, f, kind=kind); out[-1]['k'] = round(float(0.01 / np.sqrt((heard(x / abs(x).max() * 0.9) ** 2).sum() / SR)), 4)

@recipe('lad', {
  580699: ('AgnesLenz', 8762821, 'passos grama (steps on grass)'), 545511: ('kr-sound', 6885527, 'Steps - Dirt'), 757207: ('HenKonen', 10938187, 'Footsteps stone floor'),
  764473: ('ChloePieterse', 15688677, 'Footsteps on wood'), 749712: ('RFCaldas', 3838926, 'Steps on metal stair Up and Down 1'), 757206: ('HenKonen', 10938187, 'Footsteps snow'),
  646663: ('SoundDesignForYou', 13085623, 'Landing On The Ground [6]'), 391447: ('saturdaysoundguy', 7280678, 'Shirt Whoosh 2'),
  **{n: ('Macsat-Rd', 7287741, 'Celesta, middle ' + w) for n, (w, _) in CELESTA.items()}})
def lad(out):
  for kind, (n, at, top, low) in STEPS.items():
    for a in at: add(out, edges(soften(rumble_off(tame(load(n, max(0, a - 0.004), 0.4)), low), top), 0.005, 0.2, 0.16), 'step_' + kind)
    body = soften(rumble_off(tame(load(646663, 0.21, 0.4)), 60), 700) # his weight: the soft low part of a real landing, under the same ground as the steps
    for a in at[:3]:
      g = soften(rumble_off(tame(speed(load(n, max(0, a - 0.004), 0.5), 0.8)), low * 0.8), top); m = min(len(g), len(body)); weigh = lambda x: np.sqrt((heard(x[:m]) ** 2).sum())
      add(out, edges(g[:m] / weigh(g) + 0.5 * body[:m] / weigh(body), 0.005, 0.3, 0.2), 'land_' + kind)
  for a in (0.50, 3.60, 6.90): # the jump: a swish of cloth that rises a little, with a soft round note inside it for the spring
    x = load(391447, a, 0.6); x = speed(x, np.linspace(0.95, 1.35, len(x))); x = edges(soften(rumble_off(tame(x), 160), 2400), 0.012, 0.22, 0.2); t = np.arange(len(x)) / SR
    note = np.sin(2 * np.pi * np.cumsum(230 * 2 ** (np.minimum(t / 0.14, 1) * 0.75)) / SR) * np.minimum(t / 0.012, 1) * 10 ** (-t / 0.13)
    weigh = lambda x: np.sqrt((heard(x) ** 2).sum()); add(out, edges(x / weigh(x) + 0.9 * note / weigh(note), 0.006, 0.22, 0.25), 'hop')
  n, f = 420498, 835.45 # the coin keeps its two notes, B and E, on a celesta: its G sharp, which measures 835.45 Hz
  x = trim(rumble_off(load(n, 0, 2.2), 150)); two = np.zeros(int(0.62 * SR))
  for at, hz, vol in ((0, 987.77, 0.6), (0.065, 1318.51, 1)): y = speed(x, hz / f)[:len(two) - int(at * SR)]; two[int(at * SR):int(at * SR) + len(y)] += y * vol
  add(out, edges(soften(two, 5200), 0.002, 0.62, 0.5), 'coin')
