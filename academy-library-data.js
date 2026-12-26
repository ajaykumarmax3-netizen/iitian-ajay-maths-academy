/* Original compact revision reference. Each entry contains a formula and its conditions. */
window.AcademyFormulaData = {
class11:{
"Sets":[["Union","n(A ∪ B) = n(A) + n(B) − n(A ∩ B)","Finite sets."],["Subsets","Number of subsets = 2ⁿ","n = number of elements."],["De Morgan","(A ∪ B)′ = A′ ∩ B′; (A ∩ B)′ = A′ ∪ B′","Complements relative to the same universal set."]],
"Relations & Functions":[["Cartesian product","n(A × B) = n(A)n(B)","Finite sets."],["Relations","Number of relations from A to B = 2^(mn)","|A| = m, |B| = n."],["Functions","Number of functions A → B = n^m","Finite nonempty domain and codomain."]],
"Trigonometric Functions":[["Identity","sin²x + cos²x = 1","All real x."],["Addition","sin(x ± y) = sin x cos y ± cos x sin y","Angles in common units."],["Cosine addition","cos(x ± y) = cos x cos y ∓ sin x sin y","All real angles."],["Double angle","cos 2x = 1 − 2sin²x = 2cos²x − 1","All real x."]],
"Complex Numbers & Quadratic Equations":[["Quadratic roots","x = (−b ± √(b² − 4ac))/(2a)","a ≠ 0; complex roots allowed."],["Modulus","|a + ib| = √(a² + b²)","a,b real."],["Vieta","α + β = −b/a; αβ = c/a","Roots of ax² + bx + c = 0, a ≠ 0."]],
"Linear Inequalities":[["Sign reversal","a < b ⇒ ac > bc when c < 0","Multiplication by a negative reverses the inequality."],["Interval","|x − a| < r ⇔ a − r < x < a + r","r > 0."]],
"Permutations & Combinations":[["Permutation","ⁿPᵣ = n!/(n−r)!","Integers 0 ≤ r ≤ n."],["Combination","ⁿCᵣ = n!/[r!(n−r)!]","Order does not matter."],["Repeated objects","n!/(n₁!n₂!⋯nₖ!)","n₁ + … + nₖ = n."]],
"Binomial Theorem":[["Expansion","(a+b)ⁿ = Σᵣ₌₀ⁿ ⁿCᵣ a^(n−r)bʳ","n a nonnegative integer."],["Binomial sum","Σᵣ₌₀ⁿ ⁿCᵣ = 2ⁿ","n ≥ 0 integer."]],
"Sequences & Series":[["AP","aₙ = a + (n−1)d; Sₙ = n[2a+(n−1)d]/2","n ≥ 1."],["GP","Sₙ = a(1−rⁿ)/(1−r)","r ≠ 1; if r = 1, Sₙ = na."],["Infinite GP","S∞ = a/(1−r)","|r| < 1."],["Sum of squares","1² + ⋯ + n² = n(n+1)(2n+1)/6","n ≥ 1 integer."]],
"Straight Lines":[["Slope","m = (y₂−y₁)/(x₂−x₁)","x₂ ≠ x₁."],["Point-slope","y−y₁ = m(x−x₁)","Nonvertical line."],["Distance","d = |Ax₀+By₀+C|/√(A²+B²)","Point to Ax+By+C=0; A,B not both zero."]],
"Conic Sections":[["Circle","(x−h)²+(y−k)²=r²","Centre (h,k), r > 0."],["Parabola","y² = 4ax","Focus (a,0), directrix x=−a; a>0."],["Ellipse","x²/a²+y²/b²=1; c²=a²−b²","a>b>0."],["Hyperbola","x²/a²−y²/b²=1; c²=a²+b²","a,b>0."]],
"Introduction to 3D Geometry":[["Distance","d = √[(x₂−x₁)²+(y₂−y₁)²+(z₂−z₁)²]","Euclidean coordinates."],["Midpoint","((x₁+x₂)/2, (y₁+y₂)/2, (z₁+z₂)/2)","Midpoint of a segment."]],
"Limits & Derivatives":[["Standard limit","limₓ→₀ sin x/x = 1","x in radians."],["Power rule","d(xⁿ)/dx = nxⁿ⁻¹","Integer n, where defined."],["Product rule","(uv)′ = u′v + uv′","Differentiable u,v."],["Chain rule","(f∘g)′ = f′(g(x))g′(x)","Where both derivatives exist."]],
"Statistics":[["Mean","x̄ = Σxᵢ/n","n ≥ 1."],["Variance","σ² = Σ(xᵢ−x̄)²/n","Population variance."],["Frequency mean","x̄=Σfᵢxᵢ/Σfᵢ","Positive total frequency."]],
"Probability":[["Complement","P(A′) = 1−P(A)","Any event."],["Union","P(A ∪ B)=P(A)+P(B)−P(A∩B)","Any two events."]]
},
class12:{
"Relations & Functions":[["Composition","(f∘g)(x)=f(g(x))","Range of g must lie in domain of f."],["Inverse","f⁻¹∘f = id; f∘f⁻¹ = id","f bijective between specified sets."]],
"Inverse Trigonometric Functions":[["Principal values","arcsin x ∈ [−π/2,π/2]; arccos x ∈ [0,π]","−1 ≤ x ≤ 1."],["Identity","arcsin x + arccos x = π/2","−1 ≤ x ≤ 1."],["Arctangent","arctan x ∈ (−π/2,π/2)","x real."]],
"Matrices":[["Transpose","(AB)ᵀ=BᵀAᵀ","Compatible sizes."],["Inverse","A⁻¹=adj(A)/det(A)","Square A, det(A)≠0."],["2×2 inverse","[a b; c d]⁻¹ = [d −b; −c a]/(ad−bc)","ad−bc≠0."]],
"Determinants":[["2×2 determinant","det[a b; c d] = ad−bc","Square 2×2 matrix."],["Multiplication","det(AB)=det(A)det(B)","Square matrices of same size."],["Transpose","det(Aᵀ)=det(A)","Square A."]],
"Continuity & Differentiability":[["Continuity","limₓ→ₐ f(x)=f(a)","Limit and value exist."],["Chain rule","d[f(g(x))]/dx=f′(g(x))g′(x)","Differentiable functions."],["Log derivative","d(ln x)/dx=1/x","x>0."],["Inverse trig derivative","d(arcsin x)/dx=1/√(1−x²)","−1<x<1."]],
"Applications of Derivatives":[["Increasing","f′(x)>0 ⇒ f strictly increasing on interval","Differentiable throughout interval."],["Local extrema","f′(a)=0, f″(a)>0 ⇒ local minimum","Second derivative test; <0 gives maximum."],["Tangent","y−f(a)=f′(a)(x−a)","Finite derivative at a."]],
"Integrals":[["Power rule","∫xⁿ dx=x^(n+1)/(n+1)+C","n≠−1, on interval where defined."],["Log integral","∫dx/x=ln|x|+C","x≠0."],["By parts","∫u dv=uv−∫v du","Suitable differentiable functions."],["Fundamental theorem","∫ₐᵇ f(x)dx=F(b)−F(a)","Continuous f, F′=f."]],
"Applications of Integrals":[["Area","Area = ∫ₐᵇ |f(x)| dx","Continuous curve above/below x-axis."],["Between curves","Area = ∫ₐᵇ |f(x)−g(x)| dx","Split at intersections when evaluating."]],
"Differential Equations":[["Separable","dy/dx=g(x)h(y) ⇒ ∫dy/h(y)=∫g(x)dx+C","On h(y)≠0; check constant solutions separately."],["Linear first order","y′+P(x)y=Q(x); IF=e^(∫P dx)","Continuous coefficients on interval."],["Solution","y·IF=∫Q·IF dx+C","Use same integrating factor."]],
"Vector Algebra":[["Dot product","a·b=|a||b|cos θ","Nonzero vectors for angle."],["Cross product","|a×b|=|a||b|sin θ","Vectors in 3D."],["Projection","comp_b a=(a·b)/|b|","b≠0."]],
"Three Dimensional Geometry":[["Line","r=a+λb","b≠0 is direction vector."],["Plane","n·(r−a)=0","n≠0 is normal."],["Distance to plane","|Ax₀+By₀+Cz₀+D|/√(A²+B²+C²)","A,B,C not all zero."]],
"Linear Programming":[["Objective","Z=ax+by","Optimize over feasible region."],["Corner method","For a nonempty bounded polygon, a linear objective attains extrema at vertices.","Multiple optimal points possible."]],
"Probability":[["Conditional","P(A|B)=P(A∩B)/P(B)","P(B)>0."],["Independence","P(A∩B)=P(A)P(B)","Criterion for two independent events."],["Bayes","P(Aᵢ|B)=P(B|Aᵢ)P(Aᵢ)/ΣⱼP(B|Aⱼ)P(Aⱼ)","Partition with positive probabilities; P(B)>0."]]
}};
