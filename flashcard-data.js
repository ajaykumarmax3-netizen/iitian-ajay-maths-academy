/* Selected starter study cards, adapted from the academy formula library. Stable IDs are also used by the progress table. */
window.AcademyFlashcards = [
  {
    "id": "class11-sets-union",
    "course": "class11",
    "topic": "Sets",
    "title": "Union",
    "prompt": "Recall the inclusion–exclusion formula for the number of elements in the union of two finite sets.",
    "answer": "n(A ∪ B) = n(A) + n(B) − n(A ∩ B)",
    "note": "Finite sets.",
    "latex": "n(A\\cup B)=n(A)+n(B)-n(A\\cap B)"
  },
  {
    "id": "class11-sets-subsets",
    "course": "class11",
    "topic": "Sets",
    "title": "Subsets",
    "prompt": "How many subsets does a set with n elements have?",
    "answer": "Number of subsets = 2ⁿ",
    "note": "n = number of elements.",
    "latex": "\\text{Number of subsets}=2^n"
  },
  {
    "id": "class11-sets-de-morgan",
    "course": "class11",
    "topic": "Sets",
    "title": "De Morgan",
    "prompt": "State both De Morgan laws for complements of sets.",
    "answer": "(A ∪ B)′ = A′ ∩ B′; (A ∩ B)′ = A′ ∪ B′",
    "note": "Complements relative to the same universal set.",
    "latex": "(A\\cup B)'=A'\\cap B';\\quad (A\\cap B)'=A'\\cup B'"
  },
  {
    "id": "class11-relations-functions-cartesian-product",
    "course": "class11",
    "topic": "Relations & Functions",
    "title": "Cartesian product",
    "prompt": "What is the cardinality of the Cartesian product of two finite sets?",
    "answer": "n(A × B) = n(A)n(B)",
    "note": "Finite sets.",
    "latex": "n(A\\times B)=n(A)n(B)"
  },
  {
    "id": "class11-relations-functions-relations",
    "course": "class11",
    "topic": "Relations & Functions",
    "title": "Relations",
    "prompt": "If |A| = m and |B| = n, how many relations from A to B are possible?",
    "answer": "Number of relations from A to B = 2^(mn)",
    "note": "|A| = m, |B| = n.",
    "latex": "\\text{Number of relations from }A\\text{ to }B=2^{mn}"
  },
  {
    "id": "class11-relations-functions-functions",
    "course": "class11",
    "topic": "Relations & Functions",
    "title": "Functions",
    "prompt": "If |A| = m and |B| = n, how many functions from A to B are possible?",
    "answer": "Number of functions A → B = n^m",
    "note": "Finite nonempty domain and codomain.",
    "latex": "\\text{Number of functions }A\\to B=n^m"
  },
  {
    "id": "class11-trigonometric-functions-identity",
    "course": "class11",
    "topic": "Trigonometric Functions",
    "title": "Identity",
    "prompt": "State the fundamental Pythagorean trigonometric identity.",
    "answer": "sin²x + cos²x = 1",
    "note": "All real x.",
    "latex": "\\sin^2 x+\\cos^2 x=1"
  },
  {
    "id": "class11-trigonometric-functions-addition",
    "course": "class11",
    "topic": "Trigonometric Functions",
    "title": "Addition",
    "prompt": "Recall the sine sum and difference formulas.",
    "answer": "sin(x ± y) = sin x cos y ± cos x sin y",
    "note": "Angles in common units.",
    "latex": "\\sin(x\\pm y)=\\sin x\\cos y\\pm\\cos x\\sin y"
  },
  {
    "id": "class11-trigonometric-functions-cosine-addition",
    "course": "class11",
    "topic": "Trigonometric Functions",
    "title": "Cosine addition",
    "prompt": "Recall the cosine sum and difference formulas.",
    "answer": "cos(x ± y) = cos x cos y ∓ sin x sin y",
    "note": "All real angles.",
    "latex": "\\cos(x\\pm y)=\\cos x\\cos y\\mp\\sin x\\sin y"
  },
  {
    "id": "class11-trigonometric-functions-double-angle",
    "course": "class11",
    "topic": "Trigonometric Functions",
    "title": "Double angle",
    "prompt": "Write the cosine double-angle identity in forms involving sin²x or cos²x.",
    "answer": "cos 2x = 1 − 2sin²x = 2cos²x − 1",
    "note": "All real x.",
    "latex": "\\cos 2x=1-2\\sin^2 x=2\\cos^2 x-1"
  },
  {
    "id": "class11-complex-numbers-quadratic-equations-quadratic-roots",
    "course": "class11",
    "topic": "Complex Numbers & Quadratic Equations",
    "title": "Quadratic roots",
    "prompt": "What is the quadratic formula for ax² + bx + c = 0?",
    "answer": "x = (−b ± √(b² − 4ac))/(2a)",
    "note": "a ≠ 0; complex roots allowed.",
    "latex": "x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}"
  },
  {
    "id": "class11-complex-numbers-quadratic-equations-modulus",
    "course": "class11",
    "topic": "Complex Numbers & Quadratic Equations",
    "title": "Modulus",
    "prompt": "How do you calculate the modulus of a + ib?",
    "answer": "|a + ib| = √(a² + b²)",
    "note": "a,b real.",
    "latex": "|a+ib|=\\sqrt{a^2+b^2}"
  },
  {
    "id": "class11-complex-numbers-quadratic-equations-vieta",
    "course": "class11",
    "topic": "Complex Numbers & Quadratic Equations",
    "title": "Vieta",
    "prompt": "What are the sum and product of the roots of ax² + bx + c = 0?",
    "answer": "α + β = −b/a; αβ = c/a",
    "note": "Roots of ax² + bx + c = 0, a ≠ 0.",
    "latex": "\\alpha+\\beta=-\\frac ba;\\quad\\alpha\\beta=\\frac ca"
  },
  {
    "id": "class11-linear-inequalities-sign-reversal",
    "course": "class11",
    "topic": "Linear Inequalities",
    "title": "Sign reversal",
    "prompt": "What happens to a strict inequality when multiplied by a negative number?",
    "answer": "a < b ⇒ ac > bc when c < 0",
    "note": "Multiplication by a negative reverses the inequality.",
    "latex": "a<b\\implies ac>bc\\quad(c<0)"
  },
  {
    "id": "class11-linear-inequalities-interval",
    "course": "class11",
    "topic": "Linear Inequalities",
    "title": "Interval",
    "prompt": "Express |x − a| < r as a double inequality.",
    "answer": "|x − a| < r ⇔ a − r < x < a + r",
    "note": "r > 0.",
    "latex": "|x-a|<r\\iff a-r<x<a+r"
  },
  {
    "id": "class11-permutations-combinations-permutation",
    "course": "class11",
    "topic": "Permutations & Combinations",
    "title": "Permutation",
    "prompt": "How many ordered selections of r objects can be made from n distinct objects?",
    "answer": "ⁿPᵣ = n!/(n−r)!",
    "note": "Integers 0 ≤ r ≤ n.",
    "latex": "{}^nP_r=\\frac{n!}{(n-r)!}"
  },
  {
    "id": "class11-permutations-combinations-combination",
    "course": "class11",
    "topic": "Permutations & Combinations",
    "title": "Combination",
    "prompt": "How many unordered selections of r objects can be made from n distinct objects?",
    "answer": "ⁿCᵣ = n!/[r!(n−r)!]",
    "note": "Integers 0 ≤ r ≤ n; order does not matter.",
    "latex": "{}^nC_r=\\frac{n!}{r!(n-r)!}"
  },
  {
    "id": "class11-permutations-combinations-repeated-objects",
    "course": "class11",
    "topic": "Permutations & Combinations",
    "title": "Repeated objects",
    "prompt": "How many distinct arrangements are possible when n objects include repeated groups of sizes n₁, n₂, …?",
    "answer": "n!/(n₁!n₂!⋯nₖ!)",
    "note": "n₁ + … + nₖ = n.",
    "latex": "\\frac{n!}{n_1!n_2!\\cdots n_k!}"
  },
  {
    "id": "class11-binomial-theorem-expansion",
    "course": "class11",
    "topic": "Binomial Theorem",
    "title": "Expansion",
    "prompt": "State the binomial expansion of (a+b)ⁿ for nonnegative integer n.",
    "answer": "(a+b)ⁿ = Σᵣ₌₀ⁿ ⁿCᵣ a^(n−r)bʳ",
    "note": "n a nonnegative integer.",
    "latex": "(a+b)^n=\\sum_{r=0}^n{}^nC_r a^{n-r}b^r"
  },
  {
    "id": "class11-binomial-theorem-binomial-sum",
    "course": "class11",
    "topic": "Binomial Theorem",
    "title": "Binomial sum",
    "prompt": "What is the sum of all binomial coefficients in row n?",
    "answer": "Σᵣ₌₀ⁿ ⁿCᵣ = 2ⁿ",
    "note": "n ≥ 0 integer.",
    "latex": "\\sum_{r=0}^n{}^nC_r=2^n"
  },
  {
    "id": "class11-sequences-series-ap",
    "course": "class11",
    "topic": "Sequences & Series",
    "title": "AP",
    "prompt": "Recall the nth term and sum of the first n terms of an arithmetic progression.",
    "answer": "aₙ = a + (n−1)d; Sₙ = n[2a+(n−1)d]/2",
    "note": "n ≥ 1.",
    "latex": "a_n=a+(n-1)d;\\quad S_n=\\frac{n[2a+(n-1)d]}2"
  },
  {
    "id": "class11-sequences-series-gp",
    "course": "class11",
    "topic": "Sequences & Series",
    "title": "GP",
    "prompt": "Recall the sum of the first n terms of a geometric progression with first term a and ratio r.",
    "answer": "Sₙ = a(1−rⁿ)/(1−r)",
    "note": "r ≠ 1; if r = 1, Sₙ = na.",
    "latex": "S_n=\\frac{a(1-r^n)}{1-r}"
  },
  {
    "id": "class11-sequences-series-infinite-gp",
    "course": "class11",
    "topic": "Sequences & Series",
    "title": "Infinite GP",
    "prompt": "When does an infinite geometric series converge, and what is its sum?",
    "answer": "S∞ = a/(1−r)",
    "note": "|r| < 1.",
    "latex": "S_\\infty=\\frac{a}{1-r}"
  },
  {
    "id": "class11-sequences-series-sum-of-squares",
    "course": "class11",
    "topic": "Sequences & Series",
    "title": "Sum of squares",
    "prompt": "Find the formula for the sum 1² + 2² + ⋯ + n².",
    "answer": "1² + ⋯ + n² = n(n+1)(2n+1)/6",
    "note": "n ≥ 1 integer.",
    "latex": "1^2+\\cdots+n^2=\\frac{n(n+1)(2n+1)}6"
  },
  {
    "id": "class11-straight-lines-slope",
    "course": "class11",
    "topic": "Straight Lines",
    "title": "Slope",
    "prompt": "How do you calculate the slope of the line through two points?",
    "answer": "m = (y₂−y₁)/(x₂−x₁)",
    "note": "x₂ ≠ x₁.",
    "latex": "m=\\frac{y_2-y_1}{x_2-x_1}"
  },
  {
    "id": "class11-straight-lines-point-slope",
    "course": "class11",
    "topic": "Straight Lines",
    "title": "Point-slope",
    "prompt": "Write the equation of a line with slope m passing through (x₁,y₁).",
    "answer": "y−y₁ = m(x−x₁)",
    "note": "Nonvertical line.",
    "latex": "y-y_1=m(x-x_1)"
  },
  {
    "id": "class11-straight-lines-distance",
    "course": "class11",
    "topic": "Straight Lines",
    "title": "Distance",
    "prompt": "What is the perpendicular distance from (x₀,y₀) to Ax+By+C=0?",
    "answer": "d = |Ax₀+By₀+C|/√(A²+B²)",
    "note": "Point to Ax+By+C=0; A,B not both zero.",
    "latex": "d=\\frac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}"
  },
  {
    "id": "class11-conic-sections-circle",
    "course": "class11",
    "topic": "Conic Sections",
    "title": "Circle",
    "prompt": "Write the equation of a circle with center (h,k) and radius r.",
    "answer": "(x−h)²+(y−k)²=r²",
    "note": "Centre (h,k), r > 0.",
    "latex": "(x-h)^2+(y-k)^2=r^2"
  },
  {
    "id": "class11-conic-sections-parabola",
    "course": "class11",
    "topic": "Conic Sections",
    "title": "Parabola",
    "prompt": "Write the standard equation of the parabola with focus (a,0) and directrix x=−a.",
    "answer": "y² = 4ax",
    "note": "Focus (a,0), directrix x=−a; a>0.",
    "latex": "y^2=4ax"
  },
  {
    "id": "class11-conic-sections-ellipse",
    "course": "class11",
    "topic": "Conic Sections",
    "title": "Ellipse",
    "prompt": "Write the standard horizontal ellipse and its focal relation.",
    "answer": "x²/a²+y²/b²=1; c²=a²−b²",
    "note": "a>b>0.",
    "latex": "\\frac{x^2}{a^2}+\\frac{y^2}{b^2}=1;\\quad c^2=a^2-b^2"
  },
  {
    "id": "class11-conic-sections-hyperbola",
    "course": "class11",
    "topic": "Conic Sections",
    "title": "Hyperbola",
    "prompt": "Write the standard horizontal hyperbola and its focal relation.",
    "answer": "x²/a²−y²/b²=1; c²=a²+b²",
    "note": "a,b>0.",
    "latex": "\\frac{x^2}{a^2}-\\frac{y^2}{b^2}=1;\\quad c^2=a^2+b^2"
  },
  {
    "id": "class11-introduction-to-3d-geometry-distance",
    "course": "class11",
    "topic": "Introduction to 3D Geometry",
    "title": "Distance",
    "prompt": "Recall the distance formula for two points in three-dimensional space.",
    "answer": "d = √[(x₂−x₁)²+(y₂−y₁)²+(z₂−z₁)²]",
    "note": "Euclidean coordinates.",
    "latex": "d=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}"
  },
  {
    "id": "class11-introduction-to-3d-geometry-midpoint",
    "course": "class11",
    "topic": "Introduction to 3D Geometry",
    "title": "Midpoint",
    "prompt": "Recall the coordinates of the midpoint of a line segment in three dimensions.",
    "answer": "((x₁+x₂)/2, (y₁+y₂)/2, (z₁+z₂)/2)",
    "note": "Midpoint of a segment.",
    "latex": "\\left(\\frac{x_1+x_2}{2},\\frac{y_1+y_2}{2},\\frac{z_1+z_2}{2}\\right)"
  },
  {
    "id": "class11-limits-derivatives-standard-limit",
    "course": "class11",
    "topic": "Limits & Derivatives",
    "title": "Standard limit",
    "prompt": "Evaluate the standard limit of sin x / x as x tends to 0.",
    "answer": "limₓ→₀ sin x/x = 1",
    "note": "x in radians.",
    "latex": "\\lim_{x\\to0}\\frac{\\sin x}{x}=1"
  },
  {
    "id": "class11-limits-derivatives-power-rule",
    "course": "class11",
    "topic": "Limits & Derivatives",
    "title": "Power rule",
    "prompt": "State the derivative power rule for an integer exponent n.",
    "answer": "d(xⁿ)/dx = nxⁿ⁻¹",
    "note": "Integer n, where defined.",
    "latex": "\\frac{d(x^n)}{dx}=nx^{n-1}"
  },
  {
    "id": "class11-limits-derivatives-product-rule",
    "course": "class11",
    "topic": "Limits & Derivatives",
    "title": "Product rule",
    "prompt": "State the product rule for differentiable functions u and v.",
    "answer": "(uv)′ = u′v + uv′",
    "note": "Differentiable u,v.",
    "latex": "(uv)'=u'v+uv'"
  },
  {
    "id": "class11-limits-derivatives-chain-rule",
    "course": "class11",
    "topic": "Limits & Derivatives",
    "title": "Chain rule",
    "prompt": "State the chain rule for the composition f∘g.",
    "answer": "(f∘g)′ = f′(g(x))g′(x)",
    "note": "Where both derivatives exist.",
    "latex": "(f\\circ g)'=f'(g(x))g'(x)"
  },
  {
    "id": "class11-statistics-mean",
    "course": "class11",
    "topic": "Statistics",
    "title": "Mean",
    "prompt": "What is the arithmetic mean of n observations?",
    "answer": "x̄ = Σxᵢ/n",
    "note": "n ≥ 1.",
    "latex": "\\bar x=\\frac{\\sum x_i}{n}"
  },
  {
    "id": "class11-statistics-variance",
    "course": "class11",
    "topic": "Statistics",
    "title": "Variance",
    "prompt": "What is the population variance in terms of deviations from the mean?",
    "answer": "σ² = Σ(xᵢ−x̄)²/n",
    "note": "Population variance.",
    "latex": "\\sigma^2=\\frac{\\sum(x_i-\\bar x)^2}{n}"
  },
  {
    "id": "class11-statistics-frequency-mean",
    "course": "class11",
    "topic": "Statistics",
    "title": "Frequency mean",
    "prompt": "How is the mean calculated for a discrete frequency distribution?",
    "answer": "x̄=Σfᵢxᵢ/Σfᵢ",
    "note": "Positive total frequency.",
    "latex": "\\bar x=\\frac{\\sum f_ix_i}{\\sum f_i}"
  },
  {
    "id": "class11-probability-complement",
    "course": "class11",
    "topic": "Probability",
    "title": "Complement",
    "prompt": "State the complement rule for the probability of an event.",
    "answer": "P(A′) = 1−P(A)",
    "note": "Any event.",
    "latex": "P(A')=1-P(A)"
  },
  {
    "id": "class11-probability-union",
    "course": "class11",
    "topic": "Probability",
    "title": "Union",
    "prompt": "State the addition rule for the probability of the union of two events.",
    "answer": "P(A ∪ B)=P(A)+P(B)−P(A∩B)",
    "note": "Any two events.",
    "latex": "P(A\\cup B)=P(A)+P(B)-P(A\\cap B)"
  },
  {
    "id": "class12-relations-functions-composition",
    "course": "class12",
    "topic": "Relations & Functions",
    "title": "Composition",
    "prompt": "How is the composition f∘g evaluated at x?",
    "answer": "(f∘g)(x)=f(g(x))",
    "note": "Range of g must lie in domain of f.",
    "latex": "(f\\circ g)(x)=f(g(x))"
  },
  {
    "id": "class12-relations-functions-inverse",
    "course": "class12",
    "topic": "Relations & Functions",
    "title": "Inverse",
    "prompt": "State the two identities satisfied by a bijection and its inverse.",
    "answer": "f⁻¹∘f = id; f∘f⁻¹ = id",
    "note": "f bijective between specified sets.",
    "latex": "f^{-1}\\circ f=\\mathrm{id};\\quad f\\circ f^{-1}=\\mathrm{id}"
  },
  {
    "id": "class12-inverse-trigonometric-functions-principal-values",
    "course": "class12",
    "topic": "Inverse Trigonometric Functions",
    "title": "Principal values",
    "prompt": "What are the principal-value ranges of arcsin and arccos?",
    "answer": "arcsin x ∈ [−π/2,π/2]; arccos x ∈ [0,π]",
    "note": "−1 ≤ x ≤ 1.",
    "latex": "\\arcsin x\\in[-\\pi/2,\\pi/2];\\quad\\arccos x\\in[0,\\pi]"
  },
  {
    "id": "class12-inverse-trigonometric-functions-identity",
    "course": "class12",
    "topic": "Inverse Trigonometric Functions",
    "title": "Identity",
    "prompt": "State the identity connecting arcsin x and arccos x.",
    "answer": "arcsin x + arccos x = π/2",
    "note": "−1 ≤ x ≤ 1.",
    "latex": "\\arcsin x+\\arccos x=\\frac\\pi2"
  },
  {
    "id": "class12-inverse-trigonometric-functions-arctangent",
    "course": "class12",
    "topic": "Inverse Trigonometric Functions",
    "title": "Arctangent",
    "prompt": "What is the principal-value range of arctan?",
    "answer": "arctan x ∈ (−π/2,π/2)",
    "note": "x real.",
    "latex": "\\arctan x\\in(-\\pi/2,\\pi/2)"
  },
  {
    "id": "class12-matrices-transpose",
    "course": "class12",
    "topic": "Matrices",
    "title": "Transpose",
    "prompt": "State the transpose rule for a product of two matrices.",
    "answer": "(AB)ᵀ=BᵀAᵀ",
    "note": "Compatible sizes.",
    "latex": "(AB)^T=B^TA^T"
  },
  {
    "id": "class12-matrices-inverse",
    "course": "class12",
    "topic": "Matrices",
    "title": "Inverse",
    "prompt": "Express the inverse of a nonsingular square matrix using its adjugate and determinant.",
    "answer": "A⁻¹=adj(A)/det(A)",
    "note": "Square A, det(A)≠0.",
    "latex": "A^{-1}=\\frac{\\operatorname{adj}(A)}{\\det A}"
  },
  {
    "id": "class12-matrices-2x2-inverse",
    "course": "class12",
    "topic": "Matrices",
    "title": "2×2 inverse",
    "prompt": "Write the formula for the inverse of a nonsingular 2×2 matrix.",
    "answer": "[a b; c d]⁻¹ = [d −b; −c a]/(ad−bc)",
    "note": "ad−bc≠0.",
    "latex": "\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}^{-1}=\\frac{1}{ad-bc}\\begin{bmatrix}d&-b\\\\-c&a\\end{bmatrix}"
  },
  {
    "id": "class12-determinants-2x2-determinant",
    "course": "class12",
    "topic": "Determinants",
    "title": "2×2 determinant",
    "prompt": "Find the determinant of a general 2×2 matrix.",
    "answer": "det[a b; c d] = ad−bc",
    "note": "Square 2×2 matrix.",
    "latex": "\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc"
  },
  {
    "id": "class12-determinants-multiplication",
    "course": "class12",
    "topic": "Determinants",
    "title": "Multiplication",
    "prompt": "State the determinant rule for a product of square matrices.",
    "answer": "det(AB)=det(A)det(B)",
    "note": "Square matrices of same size.",
    "latex": "\\det(AB)=\\det(A)\\det(B)"
  },
  {
    "id": "class12-determinants-transpose",
    "course": "class12",
    "topic": "Determinants",
    "title": "Transpose",
    "prompt": "How does transposing a square matrix affect its determinant?",
    "answer": "det(Aᵀ)=det(A)",
    "note": "Square A.",
    "latex": "\\det(A^T)=\\det(A)"
  },
  {
    "id": "class12-continuity-differentiability-continuity",
    "course": "class12",
    "topic": "Continuity & Differentiability",
    "title": "Continuity",
    "prompt": "What is the condition for continuity of f at a?",
    "answer": "limₓ→ₐ f(x)=f(a)",
    "note": "Limit and value exist.",
    "latex": "\\lim_{x\\to a}f(x)=f(a)"
  },
  {
    "id": "class12-continuity-differentiability-chain-rule",
    "course": "class12",
    "topic": "Continuity & Differentiability",
    "title": "Chain rule",
    "prompt": "State the derivative chain rule for f(g(x)).",
    "answer": "d[f(g(x))]/dx=f′(g(x))g′(x)",
    "note": "Differentiable functions.",
    "latex": "\\frac{d[f(g(x))]}{dx}=f'(g(x))g'(x)"
  },
  {
    "id": "class12-continuity-differentiability-log-derivative",
    "course": "class12",
    "topic": "Continuity & Differentiability",
    "title": "Log derivative",
    "prompt": "Differentiate ln x.",
    "answer": "d(ln x)/dx=1/x",
    "note": "x>0.",
    "latex": "\\frac{d(\\ln x)}{dx}=\\frac1x"
  },
  {
    "id": "class12-continuity-differentiability-inverse-trig-derivative",
    "course": "class12",
    "topic": "Continuity & Differentiability",
    "title": "Inverse trig derivative",
    "prompt": "Differentiate arcsin x, stating its domain of differentiability.",
    "answer": "d(arcsin x)/dx=1/√(1−x²)",
    "note": "−1<x<1.",
    "latex": "\\frac{d(\\arcsin x)}{dx}=\\frac1{\\sqrt{1-x^2}}"
  },
  {
    "id": "class12-applications-of-derivatives-increasing",
    "course": "class12",
    "topic": "Applications of Derivatives",
    "title": "Increasing",
    "prompt": "Which sign condition on f′ implies that f is strictly increasing on an interval?",
    "answer": "f′(x)>0 ⇒ f strictly increasing on interval",
    "note": "Differentiable throughout interval.",
    "latex": "f'(x)>0\\implies f\\text{ strictly increasing on interval}"
  },
  {
    "id": "class12-applications-of-derivatives-local-extrema",
    "course": "class12",
    "topic": "Applications of Derivatives",
    "title": "Local extrema",
    "prompt": "State the second derivative test for a strict local minimum at a stationary point.",
    "answer": "f′(a)=0, f″(a)>0 ⇒ local minimum",
    "note": "Assume f is differentiable near a and f″(a) exists. f″(a)<0 gives a strict local maximum at a stationary point.",
    "latex": "f'(a)=0,\\ f''(a)>0\\implies\\text{local minimum}"
  },
  {
    "id": "class12-applications-of-derivatives-tangent",
    "course": "class12",
    "topic": "Applications of Derivatives",
    "title": "Tangent",
    "prompt": "Write the equation of the tangent to y=f(x) at x=a.",
    "answer": "y−f(a)=f′(a)(x−a)",
    "note": "Finite derivative at a.",
    "latex": "y-f(a)=f'(a)(x-a)"
  },
  {
    "id": "class12-integrals-power-rule",
    "course": "class12",
    "topic": "Integrals",
    "title": "Power rule",
    "prompt": "State the indefinite integral power rule for xⁿ.",
    "answer": "∫xⁿ dx=x^(n+1)/(n+1)+C",
    "note": "n ≠ −1; on an interval where xⁿ is real and differentiable as needed.",
    "latex": "\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}+C"
  },
  {
    "id": "class12-integrals-log-integral",
    "course": "class12",
    "topic": "Integrals",
    "title": "Log integral",
    "prompt": "Recall the antiderivative of 1/x.",
    "answer": "∫dx/x=ln|x|+C",
    "note": "x≠0.",
    "latex": "\\int\\frac{dx}{x}=\\ln|x|+C"
  },
  {
    "id": "class12-integrals-by-parts",
    "course": "class12",
    "topic": "Integrals",
    "title": "By parts",
    "prompt": "State the integration-by-parts formula.",
    "answer": "∫u dv=uv−∫v du",
    "note": "Suitable differentiable functions.",
    "latex": "\\int u\\,dv=uv-\\int v\\,du"
  },
  {
    "id": "class12-integrals-fundamental-theorem",
    "course": "class12",
    "topic": "Integrals",
    "title": "Fundamental theorem",
    "prompt": "Evaluate a definite integral in terms of an antiderivative using the fundamental theorem.",
    "answer": "∫ₐᵇ f(x)dx=F(b)−F(a)",
    "note": "Continuous f, F′=f.",
    "latex": "\\int_a^b f(x)\\,dx=F(b)-F(a)"
  },
  {
    "id": "class12-applications-of-integrals-area",
    "course": "class12",
    "topic": "Applications of Integrals",
    "title": "Area",
    "prompt": "How do you express the unsigned area between a continuous curve y=f(x) and the x-axis from a to b?",
    "answer": "Area = ∫ₐᵇ |f(x)| dx",
    "note": "Assume a ≤ b and f continuous on [a,b].",
    "latex": "\\text{Area}=\\int_a^b|f(x)|\\,dx"
  },
  {
    "id": "class12-applications-of-integrals-between-curves",
    "course": "class12",
    "topic": "Applications of Integrals",
    "title": "Between curves",
    "prompt": "Express the area between two continuous curves f and g on [a,b].",
    "answer": "Area = ∫ₐᵇ |f(x)−g(x)| dx",
    "note": "Assume a ≤ b and both curves continuous; split at intersections when evaluating.",
    "latex": "\\text{Area}=\\int_a^b|f(x)-g(x)|\\,dx"
  },
  {
    "id": "class12-differential-equations-separable",
    "course": "class12",
    "topic": "Differential Equations",
    "title": "Separable",
    "prompt": "How do you separate the equation dy/dx=g(x)h(y), and what must you check?",
    "answer": "dy/dx=g(x)h(y) ⇒ ∫dy/h(y)=∫g(x)dx+C",
    "note": "On h(y)≠0; check constant solutions separately.",
    "latex": "\\frac{dy}{dx}=g(x)h(y)\\implies\\int\\frac{dy}{h(y)}=\\int g(x)\\,dx+C"
  },
  {
    "id": "class12-differential-equations-linear-first-order",
    "course": "class12",
    "topic": "Differential Equations",
    "title": "Linear first order",
    "prompt": "Give the integrating factor for the first-order linear differential equation y′+P(x)y=Q(x).",
    "answer": "y′+P(x)y=Q(x); IF=e^(∫P dx)",
    "note": "Continuous coefficients on interval.",
    "latex": "y'+P(x)y=Q(x);\\quad\\mathrm{IF}=e^{\\int P\\,dx}"
  },
  {
    "id": "class12-differential-equations-solution",
    "course": "class12",
    "topic": "Differential Equations",
    "title": "Solution",
    "prompt": "Write the general solution of a first-order linear differential equation using its integrating factor.",
    "answer": "y·IF=∫Q·IF dx+C",
    "note": "Use same integrating factor.",
    "latex": "y\\cdot\\mathrm{IF}=\\int Q\\cdot\\mathrm{IF}\\,dx+C"
  },
  {
    "id": "class12-vector-algebra-dot-product",
    "course": "class12",
    "topic": "Vector Algebra",
    "title": "Dot product",
    "prompt": "Express the dot product of two nonzero vectors using their lengths and included angle.",
    "answer": "a·b=|a||b|cos θ",
    "note": "Nonzero vectors for angle.",
    "latex": "\\mathbf a\\cdot\\mathbf b=|\\mathbf a||\\mathbf b|\\cos\\theta"
  },
  {
    "id": "class12-vector-algebra-cross-product",
    "course": "class12",
    "topic": "Vector Algebra",
    "title": "Cross product",
    "prompt": "State the formula for the magnitude of the cross product of two vectors.",
    "answer": "|a×b|=|a||b|sin θ",
    "note": "Vectors in 3D.",
    "latex": "|\\mathbf a\\times\\mathbf b|=|\\mathbf a||\\mathbf b|\\sin\\theta"
  },
  {
    "id": "class12-vector-algebra-projection",
    "course": "class12",
    "topic": "Vector Algebra",
    "title": "Projection",
    "prompt": "Recall the scalar projection of a onto a nonzero vector b.",
    "answer": "comp_b a=(a·b)/|b|",
    "note": "b≠0.",
    "latex": "\\operatorname{comp}_{\\mathbf b}\\mathbf a=\\frac{\\mathbf a\\cdot\\mathbf b}{|\\mathbf b|}"
  },
  {
    "id": "class12-three-dimensional-geometry-line",
    "course": "class12",
    "topic": "Three Dimensional Geometry",
    "title": "Line",
    "prompt": "Write the vector equation of the line through a point with position vector a and direction b.",
    "answer": "r=a+λb",
    "note": "b≠0 is direction vector.",
    "latex": "\\mathbf r=\\mathbf a+\\lambda\\mathbf b"
  },
  {
    "id": "class12-three-dimensional-geometry-plane",
    "course": "class12",
    "topic": "Three Dimensional Geometry",
    "title": "Plane",
    "prompt": "Write the vector equation of the plane through a point with position vector a and normal n.",
    "answer": "n·(r−a)=0",
    "note": "n≠0 is normal.",
    "latex": "\\mathbf n\\cdot(\\mathbf r-\\mathbf a)=0"
  },
  {
    "id": "class12-three-dimensional-geometry-distance-to-plane",
    "course": "class12",
    "topic": "Three Dimensional Geometry",
    "title": "Distance to plane",
    "prompt": "State the perpendicular distance from (x₀,y₀,z₀) to Ax+By+Cz+D=0.",
    "answer": "|Ax₀+By₀+Cz₀+D|/√(A²+B²+C²)",
    "note": "A,B,C not all zero.",
    "latex": "\\frac{|Ax_0+By_0+Cz_0+D|}{\\sqrt{A^2+B^2+C^2}}"
  },
  {
    "id": "class12-linear-programming-objective",
    "course": "class12",
    "topic": "Linear Programming",
    "title": "Objective",
    "prompt": "Write the standard linear objective function in two variables.",
    "answer": "Z=ax+by",
    "note": "Optimize over feasible region.",
    "latex": "Z=ax+by"
  },
  {
    "id": "class12-linear-programming-corner-method",
    "course": "class12",
    "topic": "Linear Programming",
    "title": "Corner method",
    "prompt": "Where can the extrema of a linear objective be attained on a nonempty bounded feasible polygon?",
    "answer": "For a nonempty bounded polygon, a linear objective attains extrema at vertices.",
    "note": "Multiple optimal points possible.",
    "latex": null
  },
  {
    "id": "class12-probability-conditional",
    "course": "class12",
    "topic": "Probability",
    "title": "Conditional",
    "prompt": "State the formula for conditional probability P(A|B).",
    "answer": "P(A|B)=P(A∩B)/P(B)",
    "note": "P(B)>0.",
    "latex": "P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}"
  },
  {
    "id": "class12-probability-independence",
    "course": "class12",
    "topic": "Probability",
    "title": "Independence",
    "prompt": "What probability identity characterizes independence of two events?",
    "answer": "P(A∩B)=P(A)P(B)",
    "note": "Criterion for two independent events.",
    "latex": "P(A\\cap B)=P(A)P(B)"
  },
  {
    "id": "class12-probability-bayes",
    "course": "class12",
    "topic": "Probability",
    "title": "Bayes",
    "prompt": "State Bayes' theorem for a partition of the sample space.",
    "answer": "P(Aᵢ|B)=P(B|Aᵢ)P(Aᵢ)/ΣⱼP(B|Aⱼ)P(Aⱼ)",
    "note": "Partition with positive probabilities; P(B)>0.",
    "latex": "P(A_i\\mid B)=\\frac{P(B\\mid A_i)P(A_i)}{\\sum_j P(B\\mid A_j)P(A_j)}"
  }
];
