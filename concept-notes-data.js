/* Original starter recap notes and independent self-checks. No assessment data is stored. */
"use strict";
(function(root){
  const make=(concepts,pitfall,q,options,correct,explanation,demo=null)=>({concepts,pitfall,check:{q,options,correct,explanation},demo});
  const data={
    class11:{
      "Sets":make([
        ["Membership and subsets","A set contains distinct objects. x ∈ A says x is an element; B ⊆ A says every element of B belongs to A. The empty set is a subset of every set."],
        ["Operations","Union includes elements in either set, intersection includes common elements, and A ∖ B keeps elements of A that are not in B. Complements depend on the universal set."],
        ["Counting","For finite sets, subtract the overlap once when counting the union. A set with n elements has 2ⁿ subsets, including itself and the empty set."]
      ],"Do not confuse ∅ with {∅}: the former has no elements, while the latter has one.","If |A|=12, |B|=9 and |A ∩ B|=5, what is |A ∪ B|?",["21","16","26","4"],1,"12 + 9 − 5 = 16. The overlap was counted twice in the individual sizes.","sets"),
      "Relations & Functions":make([
        ["Cartesian product and relation","A × B is the set of ordered pairs (a,b) with a ∈ A and b ∈ B. A relation from A to B is any subset of A × B."],
        ["Functions","Every input in the domain must have exactly one output. Different inputs may have the same output. The range is the set of outputs actually attained, not necessarily the entire codomain."],
        ["Domain of expressions","For real-valued formulas, require nonnegative square-root radicands, nonzero denominators and positive logarithm arguments."]
      ],"A relation with an input mapped to two distinct outputs is not a function.","What is the real domain of f(x)=1/(x−4)?",["All real numbers","x ≥ 4","ℝ ∖ {4}","x > 4"],2,"The expression is defined at every real x except x=4, where the denominator is zero."),
      "Trigonometric Functions":make([
        ["Angles and signs","The unit circle gives sin θ as the y-coordinate and cos θ as the x-coordinate. 180° = π radians. Signs depend on the quadrant."],
        ["Identities","Use sin²θ+cos²θ=1 and addition formulas to transform expressions. tan θ=sin θ/cos θ only when cos θ≠0."],
        ["Graphs and equations","Sine and cosine have period 2π; tangent has period π. List every solution in the requested interval, not only the principal angle."]
      ],"Do not take a positive square root for cosine without knowing the quadrant.","If sin θ=3/5 and θ is in quadrant II, find cos θ.",["4/5","−3/5","3/5","−4/5"],3,"cos² θ=1−9/25=16/25; cosine is negative in quadrant II."),
      "Complex Numbers & Quadratic Equations":make([
        ["Complex arithmetic","Write z=a+ib, with i²=−1. Its conjugate is a−ib and z times its conjugate equals a²+b². Use the conjugate to simplify a complex denominator."],
        ["Geometry","The modulus |z| is the distance of (a,b) from the origin. The argument is an angle, with nonzero complex numbers allowing arguments that differ by multiples of 2π."],
        ["Quadratic equations","For real coefficients and a≠0, the discriminant decides whether roots are real distinct, repeated, or nonreal conjugates. Vieta relates their sum and product to coefficients."]
      ],"Remember that i²=−1; a negative real discriminant gives complex roots, not no solution in ℂ.","Find |3−4i|.",["7","1","5","25"],2,"The modulus is √(3²+(−4)²)=√25=5."),
      "Linear Inequalities":make([
        ["Order on the real line","Add or subtract the same real number on both sides without reversing the inequality. Multiply or divide by a negative number only after reversing the sign."],
        ["Intervals","Use open endpoints for strict inequalities and closed endpoints for included finite endpoints. Infinity is never included as an endpoint."],
        ["Compound inequalities","For AND, find the intersection of solution sets; for OR, find the union. When a factor has unknown sign, consider sign cases."]
      ],"Multiplying by an expression of unknown sign can lose or introduce solutions.","Solve −3x < 12.",["x < −4","x > −4","x < 4","x ≥ −4"],1,"Divide by −3; reverse < to >, so x>−4."),
      "Permutations & Combinations":make([
        ["Counting principles","Multiply counts for consecutive independent choices of stages; add counts for mutually exclusive cases."],
        ["Arrangements versus selections","Permutations distinguish order; combinations do not. For n distinct objects, nPr=nCr×r!."],
        ["Restrictions","Use cases, blocks, complementary counting or gaps depending on the restriction. Repeated identical objects require division by repeated factorials."]
      ],"Choosing a committee is a combination, not a permutation. Assigning different posts makes order relevant.","How many committees of 2 can be chosen from 6 students?",["30","12","15","36"],2,"6C2=6×5/2=15 because the two members have no ordered roles."),
      "Binomial Theorem":make([
        ["Expansion","For a nonnegative integer n, expand (a+b)ⁿ with coefficients nCr. The term numbered r+1 is nCr a^(n−r)bʳ."],
        ["Coefficients","To find a particular power of x, first write the general term, then compare its exponent with the desired power."],
        ["Symmetry","nCr=nC(n−r). Summing all coefficients in (1+x)ⁿ uses x=1; alternating signs use x=−1."]
      ],"The r-th term uses r−1 as the general-term index.","Find the coefficient of x² in (1+2x)⁴.",["6","12","16","24"],3,"Use r=2: 4C2 × 2² = 6×4=24."),
      "Sequences & Series":make([
        ["Arithmetic progression","An AP has a constant difference d. Its nth term is a+(n−1)d. Pair first and last terms to find the finite sum."],
        ["Geometric progression","A GP follows a constant ratio r between consecutive nonzero terms. Use a r^(n−1) for the nth term and the finite GP sum formula."],
        ["Infinite series","An infinite geometric sum a/(1−r) is valid when |r|<1. A finite sum has no such convergence requirement."]
      ],"Do not use a/(1−r) for a divergent nonzero GP with |r|≥1.","Find the sum of the first 5 terms of 2,5,8,…",["35","40","45","50"],1,"The fifth term is 14. Sum = 5(2+14)/2 = 40.","ap"),
      "Straight Lines":make([
        ["Slope","For a nonvertical line the slope is the change in y divided by the change in x. A vertical line has no finite slope."],
        ["Equation forms","Use point-slope form when a point and slope are known; use Ax+By+C=0 for all straight lines (A,B not both zero)."],
        ["Angles and distance","Parallel nonvertical lines have equal slopes. Perpendicular nonvertical lines have slope product −1. Point-to-line distance uses the normal vector (A,B)."]
      ],"For horizontal and vertical lines, use geometry or the general form rather than the slope product rule.","Find the slope of 2x+3y=6.",["2/3","−2/3","−3/2","3"],1,"Write y=−(2/3)x+2. The coefficient of x is the slope."),
      "Conic Sections":make([
        ["Circle","A circle is the locus of points at a fixed positive distance from its centre. Complete the square to identify the centre and radius."],
        ["Parabola","A parabola is equidistant from a focus and directrix; for y²=4ax, a>0, the focus is (a,0)."],
        ["Ellipse and hyperbola","An ellipse has a constant sum of distances to its foci; a hyperbola has a constant absolute difference. For the standard horizontal equations, c²=a²−b² and c²=a²+b² respectively."]
      ],"Identify the conic's orientation and signs before applying its standard focus formulas.","What is the focus of y²=12x?",["(0,3)","(3,0)","(12,0)","(−3,0)"],1,"Compare with y²=4ax; a=3, so the focus is (3,0)."),
      "Introduction to 3D Geometry":make([
        ["Coordinates","A point (x,y,z) describes signed distances along mutually perpendicular coordinate axes. Coordinate planes satisfy x=0, y=0 or z=0."],
        ["Distances","Apply the Pythagorean theorem to coordinate differences, giving the Euclidean distance formula in three dimensions."],
        ["Midpoints and section","Average corresponding coordinates for the midpoint. Internal division in a given positive ratio uses a weighted average of the endpoint coordinates."]
      ],"Subtract corresponding coordinates before squaring; do not add coordinates separately.","Find the midpoint of (2,−1,4) and (0,5,2).",["(2,4,6)","(1,2,3)","(1,3,2)","(2,2,3)"],1,"Average each coordinate: ((2+0)/2, (−1+5)/2, (4+2)/2)=(1,2,3)."),
      "Limits & Derivatives":make([
        ["Limits","A limit describes behaviour near a point, independent of the function's value at that point. For a finite two-sided limit, left and right limits must be equal."],
        ["Indeterminate forms","Factor, rationalize or use standard limits when direct substitution gives 0/0. Cancelling a common factor is valid near the point where that factor is nonzero."],
        ["Derivative","The derivative is the limit of the difference quotient, when it exists. Geometrically it gives the tangent slope; algebraically use power, product and chain rules."]
      ],"0/0 is indeterminate, not automatically zero or one.","Evaluate lim(x→0) sin(5x)/x, with x in radians.",["0","1","5","∞"],2,"Write 5·sin(5x)/(5x); the standard sine limit is 1, so the limit is 5."),
      "Statistics":make([
        ["Measures of centre","Mean is arithmetic average; median is the middle of ordered data (average the two middle values when the count is even); mode is a most frequent value."],
        ["Dispersion","Population variance averages squared deviations from the mean. Standard deviation is its nonnegative square root and has the same units as the data."],
        ["Frequency data","Use frequencies as weights. Divide weighted sums by the total frequency, not by the number of distinct values."]
      ],"If you add a constant to every observation, the mean changes but the variance does not.","For data 4,4,4,4, what is the population variance?",["4","16","1","0"],3,"Every observation equals the mean 4, so all squared deviations are zero."),
      "Probability":make([
        ["Sample space","List outcomes of an experiment. For finitely many equally likely outcomes, P(A)=number of favourable outcomes / total number of outcomes."],
        ["Complement and union","The complement represents the event not happening. For A or B, subtract P(A∩B) from P(A)+P(B) to avoid double counting."],
        ["Disjoint events","Mutually exclusive events cannot occur together, so their intersection has probability 0. Their union probability is the sum."]
      ],"Disjoint positive-probability events are not independent.","A fair die is rolled. What is P(not a multiple of 3)?",["1/3","1/2","2/3","5/6"],2,"Multiples of 3 are 3 and 6, so the complement has four outcomes: 4/6=2/3.")
    },
    class12:{
      "Relations & Functions":make([
        ["Equivalence relations","A relation on a set is an equivalence relation if it is reflexive, symmetric and transitive. Its equivalence classes partition the set."],
        ["One-to-one and onto","Injective means distinct inputs have distinct outputs; surjective means the range equals the specified codomain. A bijection has both properties."],
        ["Composition and inverse","In f∘g, apply g first. A two-sided inverse exists for a bijection; check both domains and codomains."]
      ],"A function may be onto for one codomain and not onto for another.","Which property makes f:ℝ→ℝ, f(x)=x³, invertible?",["Only injectivity","Only surjectivity","Both injectivity and surjectivity","Neither"],2,"The cubic is strictly increasing and attains every real value, so it is bijective."),
      "Inverse Trigonometric Functions":make([
        ["Why restrict domains","Sine, cosine and tangent are not injective on their full domains. Inverse trig functions are defined using specified principal branches."],
        ["Principal values","arcsin x lies in [−π/2,π/2], arccos x in [0,π], arctan x in (−π/2,π/2). Sine and cosine inverses require |x|≤1."],
        ["Compositions","sin(arcsin x)=x throughout the inverse domain. arcsin(sin x)=x only on the principal sine interval."]
      ],"sin⁻¹x means inverse sine here, not the reciprocal 1/sin x.","Evaluate arccos(−1/2).",["−π/3","π/3","2π/3","4π/3"],2,"cos(2π/3)=−1/2 and 2π/3 lies in [0,π]."),
      "Matrices":make([
        ["Dimensions","An m×n matrix has m rows and n columns. Addition needs equal sizes; AB exists when A's column count equals B's row count."],
        ["Multiplication","Entry (i,j) of AB is the dot product of row i of A and column j of B. Matrix multiplication is associative but generally not commutative."],
        ["Inverse and transpose","Transpose interchanges rows and columns and reverses the order of a product. A square matrix has an inverse exactly when its determinant is nonzero."]
      ],"Do not assume AB=BA or even that BA exists whenever AB exists.","If A is 3×2 and B is 2×4, what is the size of AB?",["2×2","4×3","3×4","3×2"],2,"The two inner sizes are both 2; the resulting outer sizes are 3×4.","matrix"),
      "Determinants":make([
        ["Square matrices","A determinant is a scalar defined for a square matrix. For a 2×2 matrix, calculate ad−bc."],
        ["Row operations","Interchanging two rows changes the sign; multiplying a row by k multiplies the determinant by k. Adding a multiple of another row does not change it."],
        ["Singular systems","A square matrix is invertible exactly when its determinant is nonzero. A determinant of zero means its rows/columns are linearly dependent."]
      ],"A determinant is not the same as multiplying all entries. Track every row operation's effect.","What is det([[2,3],[4,6]])?",["0","12","−12","24"],0,"2×6−3×4=0. The second row is twice the first.","matrix"),
      "Continuity & Differentiability":make([
        ["Continuity","At a point a, the finite limit must exist and equal f(a). For a piecewise function at a junction, compare both one-sided limits and the actual value."],
        ["Differentiability","The left and right derivatives must agree at interior points. Differentiability implies continuity but continuity does not guarantee a derivative."],
        ["Derivative rules","Use the product, quotient and chain rules as appropriate. For an implicit equation, differentiate both sides treating y as a function of x."]
      ],"Do not infer differentiability solely from a graph being unbroken.","Which is continuous but not differentiable at x=1?",["x²","sin x","|x−1|","eˣ"],2,"At x=1, the absolute value function has left derivative −1 and right derivative 1."),
      "Applications of Derivatives":make([
        ["Monotonicity","On an interval of differentiability, f′>0 implies f is strictly increasing, and f′<0 implies strictly decreasing."],
        ["Extrema","Candidates include critical points and, for a closed interval, endpoints. Use a first-derivative sign change or an applicable second-derivative test."],
        ["Tangent and optimisation","At x=a the tangent slope is f′(a). Model an optimisation problem as a function on the allowed domain before finding extrema."]
      ],"f′(a)=0 alone does not imply a maximum or minimum; x³ at zero is a counterexample.","What is the tangent slope to y=x² at x=3?",["3","6","9","2"],1,"Differentiate: dy/dx=2x. At x=3 this equals 6.","slope"),
      "Integrals":make([
        ["Antiderivatives","An indefinite integral describes a family of antiderivatives on an interval. Include the constant C; different intervals can have different constants."],
        ["Methods","Substitution reverses the chain rule, integration by parts reverses the product rule, and partial fractions help with suitable rational functions."],
        ["Definite integrals","For continuous f and antiderivative F, ∫ₐᵇ f(x)dx=F(b)−F(a). The definite integral represents signed accumulation."]
      ],"∫dx/x is ln|x|+C on intervals away from zero, not the power rule with n=−1.","Evaluate ∫₀¹ 6x² dx.",["1","2","3","6"],1,"An antiderivative is 2x³. Its value at 1 minus its value at 0 equals 2."),
      "Applications of Integrals":make([
        ["Area versus signed integral","Geometric area is nonnegative. For a continuous graph y=f(x) on [a,b], integrate |f(x)| to find area with the x-axis."],
        ["Between curves","Find intersections and identify the upper and lower curves on each interval. Integrate upper minus lower, or use the absolute difference."],
        ["Choose a convenient direction","Sometimes horizontal slices are easier: integrate the right-hand x-value minus the left-hand x-value with respect to y."]
      ],"If curves cross in the interval, a signed difference can cancel positive geometric area.","Find the area under y=2x on [0,2] above the x-axis.",["2","4","6","8"],1,"The area is ∫₀² 2x dx=[x²]₀²=4."),
      "Differential Equations":make([
        ["Order and solutions","Order is the highest derivative occurring. A solution satisfies the differential equation on its interval; initial conditions may determine constants."],
        ["Separation","For y′=g(x)h(y), separate variables where h(y)≠0, integrate both sides and check any constant solutions lost by division."],
        ["Linear first order","Write y′+P(x)y=Q(x). Multiply by the integrating factor exp(∫P(x)dx), converting the left side into a product derivative."]
      ],"Dividing by y can discard y=0 as a solution; always check cases where the divisor vanishes.","Solve y′=3y with y(0)=2.",["2+3x","3e^(2x)","2e^(3x)","e^(3x)+2"],2,"The general solution is Ce^(3x), including C=0. At x=0, C=2."),
      "Vector Algebra":make([
        ["Vectors and magnitude","A vector has direction and magnitude. In Cartesian coordinates, add componentwise and compute magnitude using the square root of the sum of squared components."],
        ["Dot product","The dot product is a scalar. For nonzero vectors, cos θ=(a·b)/(|a||b|); perpendicular vectors have dot product zero."],
        ["Cross product","The cross product in 3D is perpendicular to both input vectors. Its magnitude gives the parallelogram area; reversing order changes its sign."]
      ],"Dot products and cross products produce different types of results; the dot product is not a vector.","Find (2,1,−1)·(1,3,2).",["3","7","−3","0"],0,"2×1+1×3+(−1)×2=3."),
      "Three Dimensional Geometry":make([
        ["Lines","A line through position a with nonzero direction b is r=a+tb. Two lines may intersect, be parallel or be skew."],
        ["Direction and normal","A plane is determined by a point and nonzero normal n: n·(r−a)=0. A direction parallel to the plane is perpendicular to n."],
        ["Distances and angles","Use dot products for angles and the point-to-plane distance formula with the normalized plane normal. Check whether parallel direction vectors also describe coincident lines."]
      ],"Direction vector ratios can have zero components; use parametric form when symmetric fractions would have zero denominators.","Which vector is normal to the plane 2x−y+3z=7?",["(2,1,3)","(2,−1,3)","(7,0,0)","(1,2,3)"],1,"For Ax+By+Cz=D, the normal is (A,B,C)=(2,−1,3)."),
      "Linear Programming":make([
        ["Model","Choose variables and express restrictions as linear inequalities. The objective is the linear function to maximise or minimise."],
        ["Feasible region","Intersect the allowed half-planes including sign restrictions. Identify vertices of the resulting region, if any."],
        ["Optimisation","For a nonempty bounded polygonal feasible region, at least one vertex is optimal for a linear objective. Check feasibility and the behaviour of unbounded regions separately."]
      ],"A unique optimum is not guaranteed; an entire edge can be optimal.","Maximise 2x+y for x,y≥0 and x+y≤4.",["4","6","8","12"],2,"Vertices are (0,0),(4,0),(0,4), giving 0,8,4. Maximum is 8."),
      "Probability":make([
        ["Conditional probability","P(A|B) restricts the experiment to event B, where P(B)>0. The multiplication rule follows from the formula."],
        ["Independence","Events A and B are independent when P(A∩B)=P(A)P(B). Independence means learning one does not alter the other's probability when conditionals are defined."],
        ["Total probability and Bayes","For a partition, sum the probabilities of conditional paths. Bayes' theorem reverses the conditioning by dividing the joint path probability by the total observed probability."]
      ],"P(A|B) and P(B|A) are generally different.","If P(A∩B)=0.18 and P(B)=0.6, find P(A|B).",["0.108","0.3","0.42","0.6"],1,"Divide the joint probability by P(B): 0.18/0.6=0.3.")
    },
    jee:{
      "Algebra":make([
        ["Quadratics and roots","Use Vieta for sums and products of roots before computing the roots themselves. Check the discriminant for real-root conditions."],
        ["Sequences and counting","Recognize APs, GPs and binomial general terms. In counting problems, decide whether order matters before selecting a formula."],
        ["Complex numbers and matrices","Combine conjugate/modulus identities with matrix dimensions, invertibility and determinant properties. Keep domains and denominators explicit."]
      ],"Squaring an equation or clearing denominators can introduce extraneous roots; substitute back.","If roots α,β of x²−4x+3=0 are given, what is α²+β²?",["7","10","13","16"],1,"α+β=4, αβ=3. Thus α²+β²=16−6=10."),
      "Calculus":make([
        ["Limits and continuity","Determine where a function is defined, then use standard limits, algebraic simplification and side limits. Check continuity at junctions."],
        ["Differentiation","Apply product, quotient and chain rules. For optimisation, consider the entire allowed domain and test endpoints or stationary points."],
        ["Integration and area","Use substitution, partial fractions or parts. For geometry, split the integral where functions cross, and remember the difference between signed integral and area."]
      ],"A variable upper limit requires the chain rule after applying the fundamental theorem.","Find d/dx ∫₀^(3x) t² dt.",["3x²","9x²","27x²","x³"],2,"By the fundamental theorem and chain rule: (3x)²×3=27x²."),
      "Coordinate Geometry":make([
        ["Straight lines","Translate points, slopes and normals into equations. For distance use the normalized normal vector rather than a vertical difference."],
        ["Circles and conics","Complete squares and identify standard forms. For conics, determine orientation, centre (when applicable), foci and eccentricity from the equation."],
        ["Tangency","A tangent meets a smooth curve with the correct local direction. For the circle x²+y²=r², its tangent at (x₁,y₁) has normal (x₁,y₁)."]
      ],"Use the circle tangent shortcut only when the point lies on that circle.","Find the tangent to x²+y²=13 at (2,3).",["2x+3y=13","3x+2y=13","2x+3y=√13","x+y=5"],0,"Since 2²+3²=13, use xx₁+yy₁=r² to obtain 2x+3y=13."),
      "Trigonometry":make([
        ["Angles and identities","Work in consistent angle units, especially radians for calculus. Use sum-to-product, product-to-sum and multiple-angle identities when they simplify the expression."],
        ["Equations","Write general solutions before restricting to a specified interval. Consider periodicity, signs and possible denominator restrictions."],
        ["Inverse functions","Use the principal range of the inverse, not every angle with the same sine or cosine."]
      ],"Division by sin x or cos x can discard solutions where the divisor is zero.","How many solutions of cos(2x)=0 lie in [0,2π)?",["2","3","4","8"],2,"2x=π/2+kπ. The four x are π/4,3π/4,5π/4,7π/4."),
      "Vector & 3D Geometry":make([
        ["Dot and cross products","Dot products measure alignment, while cross-product magnitude gives area. Scalar triple product magnitude gives the volume of the parallelepiped."],
        ["Line and plane equations","Use a point and direction vector for lines, and a point and normal vector for planes. Convert coordinate equations carefully."],
        ["Relative position","Determine parallelism or perpendicularity using vectors, and solve simultaneous equations for intersections. Skew lines do not intersect and are not parallel."]
      ],"A scalar triple product can be negative; use its absolute value for geometric volume.","The magnitude of (1,0,0)×(0,4,0) is:",["0","1","4","5"],2,"The vectors are perpendicular with magnitudes 1 and 4. Cross-product magnitude is 1×4=4."),
      "Probability & Statistics":make([
        ["Counting outcomes","Define the sample space and represent events. Use combinations or permutations only when justified by equally likely outcomes and the experimental setup."],
        ["Conditioning","Use conditional probability and total probability to separate cases; apply Bayes' theorem to infer a cause from an observation."],
        ["Statistics","Compute weighted means for frequency data and variance from squared deviations. A constant shift changes the mean but leaves variance unchanged."]
      ],"Sampling without replacement usually changes subsequent probabilities.","A bag has 3 red and 2 blue balls. Two are drawn without replacement. What is P(both red)?",["9/25","3/10","2/5","1/5"],1,"P(first red)=3/5 and P(second red|first red)=2/4, giving 6/20=3/10."),
      "JEE Main Practice":make([
        ["Translate the question","Write down the exact target, data, constraints and units. Identify the chapter concept and whether numerical or option-based reasoning is appropriate."],
        ["Short methods","Use symmetry, substitution, sign checks, domain restrictions and simple cases when logically valid. Verify any option elimination."],
        ["Review","After solving, re-read the requested quantity. Review missed questions by recording the concept error, not just the final answer."]
      ],"Testing a single special case cannot prove a general identity.","If x+1/x=4 for real x≠0, what is x²+1/x²?",["12","14","16","18"],1,"Square the given relation: x²+2+1/x²=16, so the required value is 14."),
      "JEE Advanced Problems":make([
        ["Structure of the problem","Break a multi-concept problem into subgoals. Note restrictions and use a justified lemma or identity for each transition."],
        ["Equalities and bounds","When applying inequalities such as AM–GM, state their assumptions and equality conditions. Check whether equality is feasible in the original problem."],
        ["Check all cases","Consider boundary values, degenerate cases and possible multiple solutions. For multiple-correct questions, justify every selected option independently."]
      ],"An upper bound need not be attainable. Check the equality condition before declaring it a maximum.","If a,b,c>0 and a+b+c=12, what is the maximum abc?",["36","48","64","72"],2,"AM–GM gives abc≤(12/3)³=64, attained at a=b=c=4.")
    }
  };
  root.AcademyConceptNotes=Object.freeze(data);
})(typeof window==="object"?window:globalThis);
