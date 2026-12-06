# Step response of the series RLC circuit from the lesson: L = 10 mH, C = 1 uF, 5 V step.
# H(s) = V(s)/V_in(s) = 1/(L C s^2 + R C s + 1).
# Setup: pip install numpy scipy matplotlib
import numpy as np
from scipy import signal
import matplotlib.pyplot as plt

L, C, V0 = 10e-3, 1e-6, 5.0
wn = 1 / np.sqrt(L * C)
t = np.linspace(0, 2e-3, 4001)                       # 0 to 2 ms
for R in (100.0, 200.0, 400.0):                      # ohms: under-, critically, over-damped
    zeta = R / 2 * np.sqrt(C / L)
    sys = signal.lti([V0], [L * C, R * C, 1.0])      # step of height V0
    tout, v = signal.step(sys, T=t)
    print(f"R = {R:5.0f} ohm: zeta = {zeta:.2f}, poles = {np.round(sys.poles, 0)}, "
          f"peak v = {v.max():.3f} V, overshoot = {100 * max(v.max() / V0 - 1, 0):.1f} %")
    plt.plot(tout * 1e3, v, label=f"R = {R:.0f} Ω (ζ = {zeta:.1f})")

wd = wn * np.sqrt(1 - 0.5**2)
print(f"wn = {wn:.0f} rad/s, wd = {wd:.0f} rad/s, peak time pi/wd = {1e3 * np.pi / wd:.3f} ms, "
      f"predicted overshoot = {100 * np.exp(-0.5 * np.pi / np.sqrt(0.75)):.1f} %")
plt.axhline(V0, color="gray", ls="--"); plt.xlabel("t (ms)"); plt.ylabel("v (V)"); plt.legend(); plt.show()
