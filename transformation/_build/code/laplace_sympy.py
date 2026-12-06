# Symbolic Laplace transforms with SymPy: a repeated pole, and an initial-value problem.
# Setup: pip install sympy
import sympy as sp

t, s = sp.symbols("t s", positive=True)

# 1) Inversion with a repeated pole
F = (s + 3) / ((s + 1)**2 * (s + 2))
print("partial fractions:", sp.apart(F, s))
f = sp.inverse_laplace_transform(F, s, t)
print("f(t) =", sp.simplify(f))       # SymPy includes a factor Heaviside(t); for t > 0 it equals 1

# 2) y'' + 2y' + 5y = 5 for t > 0, y(0) = y'(0) = 0 (solved via the transform)
Y = 5 / (s * (s**2 + 2 * s + 5))
y = sp.simplify(sp.inverse_laplace_transform(Y, s, t))
print("y(t) =", y)

# Independent check: substitute back into the ODE and the initial conditions
y_t = y.subs(sp.Heaviside(t), 1)
print("residual:", sp.simplify(sp.diff(y_t, t, 2) + 2 * sp.diff(y_t, t) + 5 * y_t - 5))
print("y(0) =", sp.limit(y_t, t, 0), " y'(0) =", sp.limit(sp.diff(y_t, t), t, 0))
print("peak value y(pi/2) =", sp.nsimplify(y_t.subs(t, sp.pi / 2)), "≈", float(y_t.subs(t, sp.pi / 2)))
