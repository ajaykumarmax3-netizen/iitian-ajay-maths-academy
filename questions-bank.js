window.ACADEMY_STARTER_QUESTIONS = [
  {
    "id": "10bdbc91-1a63-5bad-a0b4-bfa1499094dd",
    "course": "class11",
    "topic": "Sets",
    "prompt": "If A = {1, 3, 5} and B = {3, 4, 5}, what is A ∩ B?",
    "options": [
      "{1, 4}",
      "{3, 5}",
      "{1, 3, 4, 5}",
      "∅"
    ],
    "correct_index": 1,
    "explanation": "The intersection contains elements common to both sets: 3 and 5.",
    "published": true
  },
  {
    "id": "b6b04779-a831-5f04-bedf-531b01e3511c",
    "course": "class11",
    "topic": "Sets",
    "prompt": "How many proper subsets does a set containing 4 distinct elements have?",
    "options": [
      "8",
      "14",
      "15",
      "16"
    ],
    "correct_index": 2,
    "explanation": "There are 2⁴ = 16 subsets; remove the set itself to obtain 15 proper subsets.",
    "published": true
  },
  {
    "id": "a84f0770-6b01-5475-90b6-bdcd78d2c2f0",
    "course": "class11",
    "topic": "Sets",
    "prompt": "In a class of 40 students, 23 study physics, 19 study chemistry and 8 study both. How many study neither?",
    "options": [
      "6",
      "8",
      "12",
      "14"
    ],
    "correct_index": 0,
    "explanation": "Physics or chemistry: 23 + 19 − 8 = 34. Neither: 40 − 34 = 6.",
    "published": true
  },
  {
    "id": "59fd2f90-6958-5669-8aea-30db82013d04",
    "course": "class11",
    "topic": "Sets",
    "prompt": "If U = {1, 2, 3, 4, 5, 6} and A = {2, 4, 6}, find Aᶜ relative to U.",
    "options": [
      "{2, 4, 6}",
      "{1, 2, 3}",
      "{1, 3, 5}",
      "∅"
    ],
    "correct_index": 2,
    "explanation": "The complement consists of the elements of U that do not belong to A.",
    "published": true
  },
  {
    "id": "db59fe10-d84f-5011-b724-b06c6c252f9e",
    "course": "class11",
    "topic": "Sets",
    "prompt": "For any sets A and B, which expression is equal to (A ∪ B)ᶜ?",
    "options": [
      "Aᶜ ∪ Bᶜ",
      "Aᶜ ∩ Bᶜ",
      "A ∩ B",
      "Aᶜ ∩ B"
    ],
    "correct_index": 1,
    "explanation": "De Morgan’s law gives (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ.",
    "published": true
  },
  {
    "id": "e3d11869-e365-5351-9bcc-c11790661b1f",
    "course": "class11",
    "topic": "Relations & Functions",
    "prompt": "Find the real domain of f(x) = √(5 − x).",
    "options": [
      "[5, ∞)",
      "(−∞, 5]",
      "ℝ",
      "[0, 5]"
    ],
    "correct_index": 1,
    "explanation": "The radicand must be nonnegative: 5 − x ≥ 0, hence x ≤ 5.",
    "published": true
  },
  {
    "id": "5dbc5c09-bf7b-569d-a06a-a885718eabe5",
    "course": "class11",
    "topic": "Relations & Functions",
    "prompt": "If f(x) = 2x − 1 and g(x) = x², find (f ∘ g)(3).",
    "options": [
      "11",
      "25",
      "17",
      "35"
    ],
    "correct_index": 2,
    "explanation": "First g(3) = 9, then f(9) = 18 − 1 = 17.",
    "published": true
  },
  {
    "id": "3b9404c5-dbdb-5adf-a97c-991bdc49d672",
    "course": "class11",
    "topic": "Relations & Functions",
    "prompt": "If |A| = 3 and |B| = 4, how many ordered pairs are in A × B?",
    "options": [
      "7",
      "12",
      "81",
      "64"
    ],
    "correct_index": 1,
    "explanation": "Pick one of 3 elements from A and one of 4 from B: 3 × 4 = 12.",
    "published": true
  },
  {
    "id": "d388f45b-976c-5005-8378-0711e19cf1dd",
    "course": "class11",
    "topic": "Trigonometric Functions",
    "prompt": "Evaluate sin(150°).",
    "options": [
      "−1/2",
      "√3/2",
      "1/2",
      "−√3/2"
    ],
    "correct_index": 2,
    "explanation": "150° = 180° − 30°; sine is positive in quadrant II, so sin 150° = 1/2.",
    "published": true
  },
  {
    "id": "4ed772e6-e159-554b-92dc-44aa7fd72e66",
    "course": "class11",
    "topic": "Trigonometric Functions",
    "prompt": "If tan θ = 3/4 and θ is acute, find sec θ.",
    "options": [
      "5/4",
      "4/5",
      "3/5",
      "7/4"
    ],
    "correct_index": 0,
    "explanation": "sec²θ = 1 + tan²θ = 1 + 9/16 = 25/16. Use the positive root.",
    "published": true
  },
  {
    "id": "d83b1686-23fc-5a48-ba8f-d069aed24f30",
    "course": "class11",
    "topic": "Trigonometric Functions",
    "prompt": "How many solutions does cos x = 0 have on [0, 2π)?",
    "options": [
      "0",
      "1",
      "2",
      "4"
    ],
    "correct_index": 2,
    "explanation": "The solutions are π/2 and 3π/2.",
    "published": true
  },
  {
    "id": "c5a69d40-8ec6-52b0-b049-df10beb6cc6d",
    "course": "class11",
    "topic": "Complex Numbers & Quadratic Equations",
    "prompt": "Find |3 − 4i|.",
    "options": [
      "1",
      "7",
      "25",
      "5"
    ],
    "correct_index": 3,
    "explanation": "The modulus is √(3² + (−4)²) = 5.",
    "published": true
  },
  {
    "id": "11f6a94c-7805-5667-8679-618502a00bba",
    "course": "class11",
    "topic": "Complex Numbers & Quadratic Equations",
    "prompt": "Simplify (2 + i)(2 − i).",
    "options": [
      "3",
      "4",
      "5",
      "4i"
    ],
    "correct_index": 2,
    "explanation": "Use (a+b)(a−b) = a²−b² and i² = −1: 4 − (−1) = 5.",
    "published": true
  },
  {
    "id": "2f89073d-73ca-59d6-b609-1afca12fefd0",
    "course": "class11",
    "topic": "Complex Numbers & Quadratic Equations",
    "prompt": "If x² − 6x + 13 = 0, which pair gives the roots?",
    "options": [
      "3 ± 2i",
      "−3 ± 2i",
      "3 ± 4i",
      "2 ± 3i"
    ],
    "correct_index": 0,
    "explanation": "The discriminant is 36 − 52 = −16. The roots are (6 ± 4i)/2 = 3 ± 2i.",
    "published": true
  },
  {
    "id": "24233e1a-e6df-50dd-b9af-2137c2bd347d",
    "course": "class11",
    "topic": "Linear Inequalities",
    "prompt": "Solve 3x − 4 < 8.",
    "options": [
      "x < 4",
      "x > 4",
      "x ≤ 4",
      "x < 12"
    ],
    "correct_index": 0,
    "explanation": "Add 4 to both sides, then divide by 3: 3x < 12 implies x < 4.",
    "published": true
  },
  {
    "id": "ac490fc4-5dcc-5591-84e1-25437501f736",
    "course": "class11",
    "topic": "Linear Inequalities",
    "prompt": "Solve −5x ≥ 15.",
    "options": [
      "x ≥ −3",
      "x ≤ −3",
      "x ≥ 3",
      "x ≤ 3"
    ],
    "correct_index": 1,
    "explanation": "Dividing by −5 reverses the inequality, giving x ≤ −3.",
    "published": true
  },
  {
    "id": "bed5702c-9720-534d-ad9e-019578637adc",
    "course": "class11",
    "topic": "Linear Inequalities",
    "prompt": "Which interval satisfies −2 < x ≤ 3?",
    "options": [
      "[−2, 3]",
      "(−2, 3)",
      "(−2, 3]",
      "[−2, 3)"
    ],
    "correct_index": 2,
    "explanation": "The lower endpoint is excluded and the upper endpoint is included.",
    "published": true
  },
  {
    "id": "307027a8-794b-555d-a91b-9822a69a2200",
    "course": "class11",
    "topic": "Permutations & Combinations",
    "prompt": "How many ways can 4 distinct books be arranged on a shelf?",
    "options": [
      "12",
      "16",
      "24",
      "48"
    ],
    "correct_index": 2,
    "explanation": "Arrange all four objects in order: 4! = 24.",
    "published": true
  },
  {
    "id": "034b7ae4-c6bc-5843-8c8e-4b69f73bde74",
    "course": "class11",
    "topic": "Permutations & Combinations",
    "prompt": "In how many ways can a committee of 2 be selected from 6 people?",
    "options": [
      "12",
      "15",
      "30",
      "36"
    ],
    "correct_index": 1,
    "explanation": "Order does not matter, so use ⁶C₂ = 6×5/2 = 15.",
    "published": true
  },
  {
    "id": "fe0e1859-edae-5e3d-8975-151a2ef9299c",
    "course": "class11",
    "topic": "Permutations & Combinations",
    "prompt": "How many distinct arrangements are there of the letters in LEVEL?",
    "options": [
      "20",
      "30",
      "60",
      "120"
    ],
    "correct_index": 1,
    "explanation": "Five letters, with L and E each repeated twice: 5!/(2!2!) = 30.",
    "published": true
  },
  {
    "id": "ddc11434-5857-5ce3-b7bd-33c3353e907c",
    "course": "class11",
    "topic": "Binomial Theorem",
    "prompt": "Find the coefficient of x² in (1 + x)⁶.",
    "options": [
      "6",
      "12",
      "15",
      "30"
    ],
    "correct_index": 2,
    "explanation": "The coefficient is ⁶C₂ = 6×5/2 = 15.",
    "published": true
  },
  {
    "id": "73b1291f-6c88-519b-80f9-0824844feebc",
    "course": "class11",
    "topic": "Binomial Theorem",
    "prompt": "What is the constant term in (2x + 3)⁴?",
    "options": [
      "16",
      "24",
      "64",
      "81"
    ],
    "correct_index": 3,
    "explanation": "Set x = 0: the constant term is 3⁴ = 81.",
    "published": true
  },
  {
    "id": "2b2b67c0-3114-55e2-9d36-752d9b884561",
    "course": "class11",
    "topic": "Binomial Theorem",
    "prompt": "How many terms remain after expanding (x + y)⁸ in distinct monomials?",
    "options": [
      "7",
      "8",
      "9",
      "16"
    ],
    "correct_index": 2,
    "explanation": "The powers of y range from 0 to 8, giving nine terms.",
    "published": true
  },
  {
    "id": "54a19c2e-a589-5eca-9841-aef039047fa1",
    "course": "class11",
    "topic": "Sequences & Series",
    "prompt": "Find the 12th term of the AP 4, 7, 10, …",
    "options": [
      "33",
      "34",
      "37",
      "40"
    ],
    "correct_index": 2,
    "explanation": "a₁ = 4 and d = 3; a₁₂ = 4 + 11×3 = 37.",
    "published": true
  },
  {
    "id": "e4a14742-8d35-59fe-9504-a04901173f21",
    "course": "class11",
    "topic": "Sequences & Series",
    "prompt": "Find the sum of the first 8 positive even integers.",
    "options": [
      "56",
      "64",
      "72",
      "80"
    ],
    "correct_index": 2,
    "explanation": "2 + 4 + … + 16 = 8×9 = 72.",
    "published": true
  },
  {
    "id": "802577f1-5f0d-5159-9072-c62362ce2c60",
    "course": "class11",
    "topic": "Sequences & Series",
    "prompt": "Evaluate the infinite GP 12 + 4 + 4/3 + …",
    "options": [
      "15",
      "16",
      "18",
      "24"
    ],
    "correct_index": 2,
    "explanation": "The common ratio is 1/3, so S = 12/(1 − 1/3) = 18.",
    "published": true
  },
  {
    "id": "fc24fea8-e2bc-55a5-8fa4-342b80526095",
    "course": "class11",
    "topic": "Straight Lines",
    "prompt": "Find the slope of the line through (2, 1) and (5, 7).",
    "options": [
      "1/2",
      "2",
      "3",
      "6"
    ],
    "correct_index": 1,
    "explanation": "Slope = (7 − 1)/(5 − 2) = 6/3 = 2.",
    "published": true
  },
  {
    "id": "f0328cd9-943b-5919-a697-ece83596b6c3",
    "course": "class11",
    "topic": "Straight Lines",
    "prompt": "Which line is perpendicular to y = 2x + 3?",
    "options": [
      "y = 2x − 1",
      "y = x/2 + 1",
      "y = −x/2 + 4",
      "y = −2x + 3"
    ],
    "correct_index": 2,
    "explanation": "The perpendicular slope is the negative reciprocal, −1/2.",
    "published": true
  },
  {
    "id": "e27714d1-1ed8-5b76-b08a-57e0e2eccf23",
    "course": "class11",
    "topic": "Straight Lines",
    "prompt": "Find the distance of (0, 0) from 3x + 4y − 10 = 0.",
    "options": [
      "1",
      "2",
      "5",
      "10"
    ],
    "correct_index": 1,
    "explanation": "Distance = |−10|/√(3² + 4²) = 10/5 = 2.",
    "published": true
  },
  {
    "id": "1e7e0d5f-35d6-542d-881a-6fae4f9e13d1",
    "course": "class11",
    "topic": "Conic Sections",
    "prompt": "Find the centre of x² + y² − 6x + 4y = 12.",
    "options": [
      "(−3, 2)",
      "(3, −2)",
      "(6, −4)",
      "(2, −3)"
    ],
    "correct_index": 1,
    "explanation": "Complete squares: (x − 3)² + (y + 2)² = 25. The centre is (3, −2).",
    "published": true
  },
  {
    "id": "7d04b5ae-5911-5731-8ab4-a037870085fc",
    "course": "class11",
    "topic": "Conic Sections",
    "prompt": "Find the focus of the parabola y² = 12x.",
    "options": [
      "(0, 3)",
      "(12, 0)",
      "(3, 0)",
      "(−3, 0)"
    ],
    "correct_index": 2,
    "explanation": "Compare with y² = 4ax: a = 3. Its focus is (a, 0).",
    "published": true
  },
  {
    "id": "9751add2-a4db-5780-8bc5-623d8e5724eb",
    "course": "class11",
    "topic": "Conic Sections",
    "prompt": "Find the eccentricity of x²/25 + y²/9 = 1.",
    "options": [
      "3/5",
      "4/5",
      "5/4",
      "16/25"
    ],
    "correct_index": 1,
    "explanation": "a = 5, b = 3 and c = √(25 − 9) = 4, so e = c/a = 4/5.",
    "published": true
  },
  {
    "id": "19e19e78-cb5b-50a9-b143-148979e08f05",
    "course": "class11",
    "topic": "Introduction to 3D Geometry",
    "prompt": "Find the midpoint of (1, 3, 5) and (5, 7, 9).",
    "options": [
      "(2, 2, 2)",
      "(3, 5, 7)",
      "(6, 10, 14)",
      "(4, 5, 6)"
    ],
    "correct_index": 1,
    "explanation": "Average the corresponding coordinates: (3, 5, 7).",
    "published": true
  },
  {
    "id": "7b0a24c6-4f07-5d84-9367-e4e5db19d965",
    "course": "class11",
    "topic": "Introduction to 3D Geometry",
    "prompt": "Find the distance between (1, 2, 3) and (3, 3, 5).",
    "options": [
      "2",
      "3",
      "√7",
      "5"
    ],
    "correct_index": 1,
    "explanation": "The coordinate differences are 2, 1 and 2, so the distance is √9 = 3.",
    "published": true
  },
  {
    "id": "35e60370-5c8b-5abe-a250-20ce8cd891bd",
    "course": "class11",
    "topic": "Introduction to 3D Geometry",
    "prompt": "Which point lies on the yz-plane?",
    "options": [
      "(2, 0, 1)",
      "(1, 2, 0)",
      "(0, 3, −4)",
      "(2, 1, 3)"
    ],
    "correct_index": 2,
    "explanation": "Every point on the yz-plane has x = 0.",
    "published": true
  },
  {
    "id": "d9c09904-9bf9-53e1-b017-de646960bd3a",
    "course": "class11",
    "topic": "Limits & Derivatives",
    "prompt": "Evaluate lim(x→4) (x² − 16)/(x − 4).",
    "options": [
      "0",
      "4",
      "8",
      "16"
    ],
    "correct_index": 2,
    "explanation": "Factor (x² − 16) = (x − 4)(x + 4); the limit is 8.",
    "published": true
  },
  {
    "id": "781566a9-2303-5cf4-96b1-02217b3adb37",
    "course": "class11",
    "topic": "Limits & Derivatives",
    "prompt": "Find d/dx of 5x³ − 2x.",
    "options": [
      "15x² − 2",
      "15x − 2",
      "5x² − 2",
      "15x³"
    ],
    "correct_index": 0,
    "explanation": "Apply the power rule term by term: 15x² − 2.",
    "published": true
  },
  {
    "id": "f312a40c-c86f-57b1-9452-308f0d43c7de",
    "course": "class11",
    "topic": "Limits & Derivatives",
    "prompt": "Find the slope of y = x² at x = −2.",
    "options": [
      "−4",
      "−2",
      "2",
      "4"
    ],
    "correct_index": 0,
    "explanation": "The derivative is 2x; at x = −2 the slope equals −4.",
    "published": true
  },
  {
    "id": "834f897d-db65-5ddf-8a93-4df2e46559a7",
    "course": "class11",
    "topic": "Statistics",
    "prompt": "Find the mean of 3, 5, 7 and 9.",
    "options": [
      "5",
      "6",
      "7",
      "8"
    ],
    "correct_index": 1,
    "explanation": "Mean = (3 + 5 + 7 + 9)/4 = 24/4 = 6.",
    "published": true
  },
  {
    "id": "b0a55f20-97e6-5b00-b4cd-5e38803d1c65",
    "course": "class11",
    "topic": "Statistics",
    "prompt": "Find the median of 9, 2, 7, 4, 5.",
    "options": [
      "4",
      "5",
      "7",
      "9"
    ],
    "correct_index": 1,
    "explanation": "Sort: 2, 4, 5, 7, 9. The middle value is 5.",
    "published": true
  },
  {
    "id": "04399a9b-e0a7-5031-918e-f3d6693286ec",
    "course": "class11",
    "topic": "Statistics",
    "prompt": "Find the population variance of 2, 4, 6.",
    "options": [
      "2",
      "8/3",
      "4",
      "16/3"
    ],
    "correct_index": 1,
    "explanation": "Mean = 4. Squared deviations: 4, 0, 4. Variance = 8/3.",
    "published": true
  },
  {
    "id": "79cc805f-40ee-5ab9-b0a1-2093f7e47c1e",
    "course": "class11",
    "topic": "Probability",
    "prompt": "A fair die is rolled once. Find the probability of a prime number.",
    "options": [
      "1/6",
      "1/3",
      "1/2",
      "2/3"
    ],
    "correct_index": 2,
    "explanation": "The prime faces are 2, 3 and 5. Probability = 3/6 = 1/2.",
    "published": true
  },
  {
    "id": "c8bab149-e4e2-5221-9718-4aa31b83c5a9",
    "course": "class11",
    "topic": "Probability",
    "prompt": "Two fair coins are tossed. What is the probability of exactly one head?",
    "options": [
      "1/4",
      "1/2",
      "3/4",
      "1"
    ],
    "correct_index": 1,
    "explanation": "The equally likely outcomes HT and TH give 2 out of 4.",
    "published": true
  },
  {
    "id": "f668dbf6-9687-5f50-bc17-3ad42a6fc060",
    "course": "class11",
    "topic": "Probability",
    "prompt": "If P(A) = 0.65, find P(Aᶜ).",
    "options": [
      "0.25",
      "0.35",
      "0.65",
      "1.65"
    ],
    "correct_index": 1,
    "explanation": "The complement probability is 1 − 0.65 = 0.35.",
    "published": true
  },
  {
    "id": "bbbd563f-89cc-5d4b-9b71-700a6e6a905f",
    "course": "class12",
    "topic": "Relations & Functions",
    "prompt": "Which function from ℝ to ℝ is bijective?",
    "options": [
      "x²",
      "eˣ",
      "2x − 5",
      "abs(x)"
    ],
    "correct_index": 2,
    "explanation": "A nonconstant affine function on ℝ has exactly one preimage for every real output.",
    "published": true
  },
  {
    "id": "d28195cf-256a-5536-89ab-2309d1671d45",
    "course": "class12",
    "topic": "Relations & Functions",
    "prompt": "If f(x) = 3x + 2, find f⁻¹(x).",
    "options": [
      "(x + 2)/3",
      "(x − 2)/3",
      "3x − 2",
      "1/(3x + 2)"
    ],
    "correct_index": 1,
    "explanation": "Solve y = 3x + 2 for x to obtain (y − 2)/3.",
    "published": true
  },
  {
    "id": "fccc34a8-28bc-5fdd-aa5d-b8334a0353e8",
    "course": "class12",
    "topic": "Relations & Functions",
    "prompt": "On ℤ, define aRb when a − b is even. Which statement holds?",
    "options": [
      "R is only reflexive",
      "R is only symmetric",
      "R is an equivalence relation",
      "R is not reflexive"
    ],
    "correct_index": 2,
    "explanation": "It is reflexive, symmetric, and transitive because even integers are closed under negation and addition.",
    "published": true
  },
  {
    "id": "346b99aa-73f2-5ebf-982f-27331d4d1c60",
    "course": "class12",
    "topic": "Inverse Trigonometric Functions",
    "prompt": "Evaluate arccos(−1/2).",
    "options": [
      "−π/3",
      "π/3",
      "2π/3",
      "4π/3"
    ],
    "correct_index": 2,
    "explanation": "The principal range of arccos is [0, π]; 2π/3 has cosine −1/2.",
    "published": true
  },
  {
    "id": "f18093f8-9512-526e-98f2-8f8661b519d4",
    "course": "class12",
    "topic": "Inverse Trigonometric Functions",
    "prompt": "Evaluate arctan(1).",
    "options": [
      "0",
      "π/6",
      "π/4",
      "π/2"
    ],
    "correct_index": 2,
    "explanation": "The principal angle with tangent 1 is π/4.",
    "published": true
  },
  {
    "id": "3a9dba44-f2e1-5e92-8595-74c6b0c36641",
    "course": "class12",
    "topic": "Inverse Trigonometric Functions",
    "prompt": "Evaluate arcsin( sin(5π/6) ).",
    "options": [
      "5π/6",
      "π/6",
      "−π/6",
      "π/3"
    ],
    "correct_index": 1,
    "explanation": "sin(5π/6) = 1/2; the principal arcsin of 1/2 is π/6.",
    "published": true
  },
  {
    "id": "4ff42793-d229-586e-a6ff-5b6d714fb1ad",
    "course": "class12",
    "topic": "Matrices",
    "prompt": "If A has order 3×2 and B has order 2×4, what is the order of AB?",
    "options": [
      "2×2",
      "3×4",
      "4×3",
      "3×2"
    ],
    "correct_index": 1,
    "explanation": "The inner dimensions match. The product has the outer dimensions 3×4.",
    "published": true
  },
  {
    "id": "8f2cb2a0-31ac-5fb0-8ded-ffef915de943",
    "course": "class12",
    "topic": "Matrices",
    "prompt": "If A = [[2, 1], [−1, 3]], find Aᵀ.",
    "options": [
      "[[2, −1], [1, 3]]",
      "[[2, 1], [−1, 3]]",
      "[[3, 1], [−1, 2]]",
      "[[−2, −1], [1, −3]]"
    ],
    "correct_index": 0,
    "explanation": "Transposing interchanges rows and columns.",
    "published": true
  },
  {
    "id": "fb428f05-1bd4-5cf2-bd32-7f749b96f80e",
    "course": "class12",
    "topic": "Matrices",
    "prompt": "For the identity matrix I of order n and any n×n matrix A, which statement holds?",
    "options": [
      "AI = 0",
      "IA = I",
      "AI = IA = A",
      "A + I = A"
    ],
    "correct_index": 2,
    "explanation": "The identity matrix is the multiplicative identity.",
    "published": true
  },
  {
    "id": "7be18a22-6fee-5e24-8f6d-6e0995c9d549",
    "course": "class12",
    "topic": "Matrices",
    "prompt": "If A = [[1, 0], [2, 1]], find A².",
    "options": [
      "[[1, 0], [2, 1]]",
      "[[1, 0], [4, 1]]",
      "[[1, 0], [4, 2]]",
      "[[2, 0], [4, 2]]"
    ],
    "correct_index": 1,
    "explanation": "Multiply A by itself. The lower-left entry is 2×1 + 1×2 = 4.",
    "published": true
  },
  {
    "id": "817d1c8d-0cc2-5ae5-83df-c8e2a4e11117",
    "course": "class12",
    "topic": "Matrices",
    "prompt": "If A is symmetric, which relation holds?",
    "options": [
      "Aᵀ = −A",
      "Aᵀ = A",
      "A² = I",
      "det A = 1"
    ],
    "correct_index": 1,
    "explanation": "A symmetric matrix is defined by equality to its transpose.",
    "published": true
  },
  {
    "id": "4bfdca27-c35c-5927-9cdc-b901eca8a8a8",
    "course": "class12",
    "topic": "Determinants",
    "prompt": "Find det [[4, 3], [2, 5]].",
    "options": [
      "8",
      "10",
      "14",
      "26"
    ],
    "correct_index": 2,
    "explanation": "The determinant is 4×5 − 3×2 = 20 − 6 = 14.",
    "published": true
  },
  {
    "id": "d8d4cfb1-1906-5097-8d4a-b7f9f3605239",
    "course": "class12",
    "topic": "Determinants",
    "prompt": "If two rows of a square matrix are equal, what is its determinant?",
    "options": [
      "0",
      "1",
      "−1",
      "Always positive"
    ],
    "correct_index": 0,
    "explanation": "Interchanging equal rows leaves the matrix unchanged but changes the determinant sign, so det = 0.",
    "published": true
  },
  {
    "id": "2cadf987-e393-5b71-b7a7-d7a94c905c0b",
    "course": "class12",
    "topic": "Determinants",
    "prompt": "If det A = 3 for a 3×3 matrix, find det(2A).",
    "options": [
      "6",
      "12",
      "18",
      "24"
    ],
    "correct_index": 3,
    "explanation": "Each of the three rows is scaled by 2, giving 2³ det A = 24.",
    "published": true
  },
  {
    "id": "72302496-dc7c-52b8-aeb9-4ada0e9ccec5",
    "course": "class12",
    "topic": "Continuity & Differentiability",
    "prompt": "For f(x) = kx when x < 2 and f(x) = 6 when x ≥ 2, find k for continuity at x = 2.",
    "options": [
      "2",
      "3",
      "4",
      "6"
    ],
    "correct_index": 1,
    "explanation": "The left limit 2k must equal f(2) = 6, so k = 3.",
    "published": true
  },
  {
    "id": "6c645aee-24b2-5d1c-83d2-e6745fd36b0d",
    "course": "class12",
    "topic": "Continuity & Differentiability",
    "prompt": "Find d/dx of e^(3x).",
    "options": [
      "e^(3x)",
      "3e^(3x)",
      "3xe^(3x)",
      "e^(x/3)"
    ],
    "correct_index": 1,
    "explanation": "Use the chain rule: derivative of 3x is 3.",
    "published": true
  },
  {
    "id": "0306c327-f115-56dc-829d-dd43b660f342",
    "course": "class12",
    "topic": "Continuity & Differentiability",
    "prompt": "Find d/dx of ln(x² + 1).",
    "options": [
      "1/(x² + 1)",
      "2/(x² + 1)",
      "2x/(x² + 1)",
      "ln(2x)"
    ],
    "correct_index": 2,
    "explanation": "The chain rule gives (2x)/(x² + 1).",
    "published": true
  },
  {
    "id": "6ad36dd9-88f0-5444-bf7a-a33d5d3d2f2a",
    "course": "class12",
    "topic": "Applications of Derivatives",
    "prompt": "On which interval is f(x) = x² − 4x increasing?",
    "options": [
      "(−∞, 2)",
      "(2, ∞)",
      "(−∞, 0)",
      "(0, 2)"
    ],
    "correct_index": 1,
    "explanation": "f′(x) = 2x − 4 is positive exactly when x > 2.",
    "published": true
  },
  {
    "id": "d9b3c2d9-aa6f-57f3-85f3-af86176b3c60",
    "course": "class12",
    "topic": "Applications of Derivatives",
    "prompt": "Find the maximum of −x² + 6x − 5 on ℝ.",
    "options": [
      "2",
      "3",
      "4",
      "5"
    ],
    "correct_index": 2,
    "explanation": "Complete the square: −(x − 3)² + 4. Maximum = 4.",
    "published": true
  },
  {
    "id": "6460989d-21b0-5823-a67d-804109f0541a",
    "course": "class12",
    "topic": "Applications of Derivatives",
    "prompt": "Find the slope of the tangent to y = x³ at x = 2.",
    "options": [
      "4",
      "6",
      "8",
      "12"
    ],
    "correct_index": 3,
    "explanation": "dy/dx = 3x²; at x = 2 it equals 12.",
    "published": true
  },
  {
    "id": "9f279160-5b43-5cc9-8f30-f70e412128b0",
    "course": "class12",
    "topic": "Integrals",
    "prompt": "Evaluate ∫ cos(2x) dx.",
    "options": [
      "sin(2x) + C",
      "½ sin(2x) + C",
      "−½ sin(2x) + C",
      "2 sin(2x) + C"
    ],
    "correct_index": 1,
    "explanation": "Differentiating ½ sin(2x) gives cos(2x).",
    "published": true
  },
  {
    "id": "6e47a613-5702-5215-9a19-201ad6d64b06",
    "course": "class12",
    "topic": "Integrals",
    "prompt": "Evaluate ∫₁³ 2x dx.",
    "options": [
      "4",
      "6",
      "8",
      "9"
    ],
    "correct_index": 2,
    "explanation": "The antiderivative is x²; 9 − 1 = 8.",
    "published": true
  },
  {
    "id": "17a98f7d-67ce-586a-9c4f-88c2939884f0",
    "course": "class12",
    "topic": "Integrals",
    "prompt": "Evaluate ∫ 1/x dx for x > 0.",
    "options": [
      "x⁻² + C",
      "ln x + C",
      "−1/x + C",
      "eˣ + C"
    ],
    "correct_index": 1,
    "explanation": "The derivative of ln x on x > 0 is 1/x.",
    "published": true
  },
  {
    "id": "3a124b6d-5d3f-523b-bd16-30ce5e607ace",
    "course": "class12",
    "topic": "Applications of Integrals",
    "prompt": "Find the area under y = 2x from x = 0 to x = 3.",
    "options": [
      "3",
      "6",
      "9",
      "18"
    ],
    "correct_index": 2,
    "explanation": "∫₀³ 2x dx = [x²]₀³ = 9.",
    "published": true
  },
  {
    "id": "54cfe41d-30cd-5f51-ac0e-fc94cd97c0f1",
    "course": "class12",
    "topic": "Applications of Integrals",
    "prompt": "Find the area between y = 4 and y = x² on 0 ≤ x ≤ 2.",
    "options": [
      "8/3",
      "16/3",
      "4",
      "8"
    ],
    "correct_index": 1,
    "explanation": "Integrate the upper curve minus the lower: [4x − x³/3]₀² = 8 − 8/3 = 16/3.",
    "published": true
  },
  {
    "id": "c340935f-e687-58b7-8523-dc43afc011ec",
    "course": "class12",
    "topic": "Applications of Integrals",
    "prompt": "Find the area bounded by y = x, the x-axis, x = 1 and x = 3.",
    "options": [
      "2",
      "3",
      "4",
      "8"
    ],
    "correct_index": 2,
    "explanation": "∫₁³ x dx = (9 − 1)/2 = 4.",
    "published": true
  },
  {
    "id": "81936378-e65a-59ed-ad88-5b5fc8affce1",
    "course": "class12",
    "topic": "Differential Equations",
    "prompt": "What is the order of d²y/dx² + 3dy/dx + y = 0?",
    "options": [
      "0",
      "1",
      "2",
      "3"
    ],
    "correct_index": 2,
    "explanation": "The highest derivative is the second derivative.",
    "published": true
  },
  {
    "id": "1112255d-7626-5ada-8161-3dd5b43865d5",
    "course": "class12",
    "topic": "Differential Equations",
    "prompt": "Solve dy/dx = 4x with y(0) = 1.",
    "options": [
      "y = 4x² + 1",
      "y = 2x² + 1",
      "y = 2x + 1",
      "y = 4x + 1"
    ],
    "correct_index": 1,
    "explanation": "Integrate: y = 2x² + C; y(0) = 1 implies C = 1.",
    "published": true
  },
  {
    "id": "ff2eb100-7adb-5b49-bb57-123c27dba652",
    "course": "class12",
    "topic": "Differential Equations",
    "prompt": "Solve dy/dx = −y with y(0) = 5.",
    "options": [
      "5eˣ",
      "5e^(−x)",
      "−5x",
      "e^(−5x)"
    ],
    "correct_index": 1,
    "explanation": "The general solution is Ce^(−x); C = 5 from the initial condition.",
    "published": true
  },
  {
    "id": "d4a218b3-cd2c-5c52-85d4-70bd62d2e03a",
    "course": "class12",
    "topic": "Vector Algebra",
    "prompt": "Evaluate (2, 1, −1) · (3, 0, 2).",
    "options": [
      "2",
      "4",
      "6",
      "8"
    ],
    "correct_index": 1,
    "explanation": "The dot product is 2×3 + 1×0 − 1×2 = 4.",
    "published": true
  },
  {
    "id": "ff952e27-f631-5798-99dd-49563dbee830",
    "course": "class12",
    "topic": "Vector Algebra",
    "prompt": "Find the magnitude of (2, −3, 6).",
    "options": [
      "5",
      "6",
      "7",
      "11"
    ],
    "correct_index": 2,
    "explanation": "The magnitude is √(4 + 9 + 36) = 7.",
    "published": true
  },
  {
    "id": "e9df2a4b-abe9-5e49-8d4a-9e28faecc11a",
    "course": "class12",
    "topic": "Vector Algebra",
    "prompt": "If two nonzero vectors have dot product zero, what is their angle?",
    "options": [
      "0°",
      "45°",
      "90°",
      "180°"
    ],
    "correct_index": 2,
    "explanation": "Their dot product is |u||v|cos θ; hence cos θ = 0 and θ = 90°.",
    "published": true
  },
  {
    "id": "f8a69565-b562-59a5-abd2-1be128582248",
    "course": "class12",
    "topic": "Three Dimensional Geometry",
    "prompt": "Which vector is parallel to d = (2, −1, 3)?",
    "options": [
      "(4, 2, 6)",
      "(−4, 2, −6)",
      "(1, 2, 3)",
      "(2, 1, −3)"
    ],
    "correct_index": 1,
    "explanation": "The second vector equals −2d, so it is parallel.",
    "published": true
  },
  {
    "id": "0234a99d-1629-5973-8378-aaa079009bb7",
    "course": "class12",
    "topic": "Three Dimensional Geometry",
    "prompt": "The line r = (1, 0, 2) + t(2, 1, −1) passes through which point at t = 1?",
    "options": [
      "(2, 1, −1)",
      "(3, 1, 1)",
      "(1, 1, 3)",
      "(3, 0, 2)"
    ],
    "correct_index": 1,
    "explanation": "Substitute t = 1 and add corresponding coordinates.",
    "published": true
  },
  {
    "id": "a30a84c3-9ff6-5b10-b05a-c24905237b07",
    "course": "class12",
    "topic": "Three Dimensional Geometry",
    "prompt": "Find the angle between directions (1, 0, 0) and (0, 1, 0).",
    "options": [
      "0°",
      "45°",
      "90°",
      "180°"
    ],
    "correct_index": 2,
    "explanation": "The direction vectors have dot product zero and nonzero lengths.",
    "published": true
  },
  {
    "id": "842b3677-5df1-5908-8262-2274eb2f1b5f",
    "course": "class12",
    "topic": "Linear Programming",
    "prompt": "Maximise Z = 3x + 2y subject to x, y ≥ 0 and x + y ≤ 4.",
    "options": [
      "4",
      "8",
      "10",
      "12"
    ],
    "correct_index": 3,
    "explanation": "The vertices are (0, 0), (4, 0), (0, 4); Z is 0, 12, 8 respectively.",
    "published": true
  },
  {
    "id": "f7b07e8d-c375-58de-a029-f72c99bb8ff3",
    "course": "class12",
    "topic": "Linear Programming",
    "prompt": "Which point is feasible for x ≥ 0, y ≥ 0 and 2x + y ≤ 6?",
    "options": [
      "(3, 1)",
      "(−1, 2)",
      "(2, 2)",
      "(4, 0)"
    ],
    "correct_index": 2,
    "explanation": "Only (2, 2) satisfies nonnegativity and 2×2 + 2 = 6.",
    "published": true
  },
  {
    "id": "11a20ea5-cb62-532b-ae41-6aaf0aad5349",
    "course": "class12",
    "topic": "Linear Programming",
    "prompt": "Minimise Z = x + 2y subject to x, y ≥ 0 and x + y ≥ 3.",
    "options": [
      "0",
      "2",
      "3",
      "6"
    ],
    "correct_index": 2,
    "explanation": "Z ≥ x+y ≥ 3; equality occurs at (3, 0).",
    "published": true
  },
  {
    "id": "e80007bf-2d64-5871-8fad-3c0c9d004f5a",
    "course": "class12",
    "topic": "Probability",
    "prompt": "If P(A ∩ B) = 0.18 and P(B) = 0.6, find P(A | B).",
    "options": [
      "0.108",
      "0.18",
      "0.3",
      "0.6"
    ],
    "correct_index": 2,
    "explanation": "Use conditional probability: 0.18/0.6 = 0.3.",
    "published": true
  },
  {
    "id": "8e7353fe-38ef-50ef-adef-01e79abd8e28",
    "course": "class12",
    "topic": "Probability",
    "prompt": "If A and B are independent, P(A)=0.4 and P(B)=0.5, find P(A ∩ B).",
    "options": [
      "0.1",
      "0.2",
      "0.4",
      "0.9"
    ],
    "correct_index": 1,
    "explanation": "For independent events, multiply probabilities: 0.4×0.5 = 0.2.",
    "published": true
  },
  {
    "id": "10878fd6-27a0-5662-bd25-c96caa47b8f3",
    "course": "class12",
    "topic": "Probability",
    "prompt": "A fair coin is tossed 3 times. Find the probability of exactly 2 heads.",
    "options": [
      "1/8",
      "1/4",
      "3/8",
      "1/2"
    ],
    "correct_index": 2,
    "explanation": "There are ³C₂ = 3 favorable outcomes among 2³ = 8 outcomes.",
    "published": true
  },
  {
    "id": "60ed5a29-687f-504b-92a6-bdedea883c8d",
    "course": "jee",
    "topic": "Algebra",
    "prompt": "If α, β are roots of x² − 8x + 12 = 0, evaluate α² + β².",
    "options": [
      "28",
      "40",
      "52",
      "64"
    ],
    "correct_index": 1,
    "explanation": "α+β=8 and αβ=12; α²+β²=64−24=40.",
    "published": true
  },
  {
    "id": "09acd5bc-5160-5121-9ae0-0ee515a1a3bc",
    "course": "jee",
    "topic": "Algebra",
    "prompt": "If z = 1 + i, find z⁴.",
    "options": [
      "4",
      "−4",
      "4i",
      "−4i"
    ],
    "correct_index": 1,
    "explanation": "z²=2i; square again to get −4.",
    "published": true
  },
  {
    "id": "016a31e0-5a0c-5876-96cb-ba7c37bbb7a0",
    "course": "jee",
    "topic": "Algebra",
    "prompt": "Find the number of integer solutions of x+y+z=7 with x,y,z≥0.",
    "options": [
      "21",
      "28",
      "36",
      "49"
    ],
    "correct_index": 2,
    "explanation": "Stars and bars: choose two separators from 9 positions, ⁹C₂ = 36.",
    "published": true
  },
  {
    "id": "576007f6-eafa-54ab-923f-1d16929feb8c",
    "course": "jee",
    "topic": "Algebra",
    "prompt": "The sum of the first n terms of an AP is Sₙ = 2n² + n. Find its fifth term.",
    "options": [
      "13",
      "17",
      "19",
      "21"
    ],
    "correct_index": 2,
    "explanation": "a₅ = S₅ − S₄ = 55 − 36 = 19.",
    "published": true
  },
  {
    "id": "9406a740-2539-5f53-8633-7ba7c82e0b80",
    "course": "jee",
    "topic": "Algebra",
    "prompt": "For a 2×2 matrix A with det A = 4, find det(A⁻¹).",
    "options": [
      "−4",
      "1/4",
      "2",
      "16"
    ],
    "correct_index": 1,
    "explanation": "det(A⁻¹) = 1/det A for an invertible matrix.",
    "published": true
  },
  {
    "id": "8d7c36ac-e799-5487-8dfe-31c4a18f832a",
    "course": "jee",
    "topic": "Calculus",
    "prompt": "Evaluate lim(x→0) (1 − cos 2x)/x², with x in radians.",
    "options": [
      "0",
      "1",
      "2",
      "4"
    ],
    "correct_index": 2,
    "explanation": "Use 1−cos 2x = 2 sin²x. The limit is 2(sin x/x)² → 2.",
    "published": true
  },
  {
    "id": "eddac5d4-1d98-5ffb-ab94-a3b334e21415",
    "course": "jee",
    "topic": "Calculus",
    "prompt": "Differentiate x ln x for x > 0.",
    "options": [
      "ln x",
      "ln x + 1",
      "x + 1",
      "1/x"
    ],
    "correct_index": 1,
    "explanation": "Product rule gives ln x + x(1/x) = ln x + 1.",
    "published": true
  },
  {
    "id": "55bd9cd0-96fd-5ed5-a6ad-3d991be604d8",
    "course": "jee",
    "topic": "Calculus",
    "prompt": "Evaluate ∫₀¹ 2x/(1+x²) dx.",
    "options": [
      "1/2",
      "1",
      "ln 2",
      "2 ln 2"
    ],
    "correct_index": 2,
    "explanation": "Substitute u=1+x²; integral is [ln(1+x²)]₀¹=ln 2.",
    "published": true
  },
  {
    "id": "2a110082-423e-5bd4-9c2c-dcb2b9a63428",
    "course": "jee",
    "topic": "Coordinate Geometry",
    "prompt": "Find the equation of the circle with diameter endpoints (0, 0) and (4, 0).",
    "options": [
      "x²+y²=4",
      "(x−2)²+y²=4",
      "(x−4)²+y²=4",
      "(x−2)²+y²=16"
    ],
    "correct_index": 1,
    "explanation": "Centre is (2,0), radius is half the diameter, 2.",
    "published": true
  },
  {
    "id": "d30e0359-0663-5b64-bf8c-c2c2b673a583",
    "course": "jee",
    "topic": "Coordinate Geometry",
    "prompt": "Find the equation of the tangent to x²+y²=13 at (2,3).",
    "options": [
      "3x+2y=13",
      "2x+3y=13",
      "2x−3y=13",
      "2x+3y=5"
    ],
    "correct_index": 1,
    "explanation": "The tangent to a circle centred at the origin at (x₁,y₁) is xx₁+yy₁=r².",
    "published": true
  },
  {
    "id": "bdb3496d-2f27-5534-a845-4b247ea41a46",
    "course": "jee",
    "topic": "Coordinate Geometry",
    "prompt": "Find the length of the latus rectum of y²=20x.",
    "options": [
      "5",
      "10",
      "20",
      "40"
    ],
    "correct_index": 2,
    "explanation": "For y²=4ax, the latus rectum has length 4a=20.",
    "published": true
  },
  {
    "id": "fbbc89f3-1d3e-5baa-882a-b345052d76b6",
    "course": "jee",
    "topic": "Trigonometry",
    "prompt": "Evaluate cos(π/3) + sin(π/6).",
    "options": [
      "0",
      "1/2",
      "1",
      "√3"
    ],
    "correct_index": 2,
    "explanation": "Each term equals 1/2, so the sum is 1.",
    "published": true
  },
  {
    "id": "3d3057b4-43ea-59c9-8fc1-134a0969fb0b",
    "course": "jee",
    "topic": "Trigonometry",
    "prompt": "How many solutions satisfy sin x = 1/2 on [0, 2π)?",
    "options": [
      "1",
      "2",
      "3",
      "4"
    ],
    "correct_index": 1,
    "explanation": "The solutions are π/6 and 5π/6.",
    "published": true
  },
  {
    "id": "35e9a022-6702-51c1-9230-864117f2651d",
    "course": "jee",
    "topic": "Trigonometry",
    "prompt": "If tan θ = 2, evaluate tan(2θ) where defined.",
    "options": [
      "−4/3",
      "4/3",
      "2/3",
      "−2"
    ],
    "correct_index": 0,
    "explanation": "Use tan(2θ)=2 tan θ/(1−tan²θ)=4/(1−4)=−4/3.",
    "published": true
  },
  {
    "id": "7d570f1d-a894-51b3-a3e8-956a9b75e9f9",
    "course": "jee",
    "topic": "Vector & 3D Geometry",
    "prompt": "Find the area of the parallelogram spanned by (2,0,0) and (0,4,0).",
    "options": [
      "4",
      "6",
      "8",
      "16"
    ],
    "correct_index": 2,
    "explanation": "The area is the magnitude of the cross product (0,0,8), namely 8.",
    "published": true
  },
  {
    "id": "56a25d0a-f104-59c7-ac76-9ca54a47f46c",
    "course": "jee",
    "topic": "Vector & 3D Geometry",
    "prompt": "Find the scalar triple product (1,0,0) · ((0,2,0) × (0,0,3)).",
    "options": [
      "0",
      "1",
      "5",
      "6"
    ],
    "correct_index": 3,
    "explanation": "The cross product is (6,0,0), whose dot product with (1,0,0) is 6.",
    "published": true
  },
  {
    "id": "a62104be-bd3b-5680-b6ae-4757111881ff",
    "course": "jee",
    "topic": "Vector & 3D Geometry",
    "prompt": "Which is a unit vector along (3,4,0)?",
    "options": [
      "(3/4,1,0)",
      "(3/5,4/5,0)",
      "(4/5,3/5,0)",
      "(3,4,1)"
    ],
    "correct_index": 1,
    "explanation": "Divide by the magnitude √(9+16)=5.",
    "published": true
  },
  {
    "id": "194675a3-633b-5301-8a17-32cf6d08d45b",
    "course": "jee",
    "topic": "Probability & Statistics",
    "prompt": "Two independent events have probabilities 1/3 and 1/4. Find the probability that neither occurs.",
    "options": [
      "1/12",
      "1/2",
      "7/12",
      "2/3"
    ],
    "correct_index": 1,
    "explanation": "Complement probabilities multiply: (2/3)(3/4)=1/2.",
    "published": true
  },
  {
    "id": "664349cb-0c81-5c94-bd0f-5723558e50eb",
    "course": "jee",
    "topic": "Probability & Statistics",
    "prompt": "A discrete random variable takes values 0 and 2, each with probability 1/2. Find its variance.",
    "options": [
      "0",
      "1",
      "2",
      "4"
    ],
    "correct_index": 1,
    "explanation": "E(X)=1 and E(X²)=2, so variance=2−1²=1.",
    "published": true
  },
  {
    "id": "0cf74c9e-ea5f-56f9-af75-d4ed40538234",
    "course": "jee",
    "topic": "Probability & Statistics",
    "prompt": "A box contains 3 red and 2 blue balls. Two are drawn without replacement. Find P(both red).",
    "options": [
      "1/5",
      "3/10",
      "9/25",
      "3/5"
    ],
    "correct_index": 1,
    "explanation": "Multiply 3/5 by 2/4 = 6/20 = 3/10.",
    "published": true
  },
  {
    "id": "0b72408d-ce8a-52c8-81db-2121b864a824",
    "course": "jee",
    "topic": "JEE Main Practice",
    "prompt": "If x+1/x=4 for x≠0, evaluate x²+1/x².",
    "options": [
      "12",
      "14",
      "16",
      "18"
    ],
    "correct_index": 1,
    "explanation": "Squaring gives x²+2+1/x²=16, so subtract 2.",
    "published": true
  },
  {
    "id": "b49ebd08-1b51-5572-b3ed-1cfb17fbd4b9",
    "course": "jee",
    "topic": "JEE Main Practice",
    "prompt": "Find the coefficient of x³ in (1+2x)⁴.",
    "options": [
      "8",
      "16",
      "24",
      "32"
    ],
    "correct_index": 3,
    "explanation": "Use ⁴C₃·2³=4×8=32.",
    "published": true
  },
  {
    "id": "7bd6c458-e59e-5ac0-953b-b6a7d3025d9a",
    "course": "jee",
    "topic": "JEE Main Practice",
    "prompt": "If f(x)=x²+1, find f(f(2)).",
    "options": [
      "10",
      "17",
      "25",
      "26"
    ],
    "correct_index": 3,
    "explanation": "f(2)=5, then f(5)=26.",
    "published": true
  },
  {
    "id": "f37f77af-4bf2-5844-90f3-c7e053ac956b",
    "course": "jee",
    "topic": "JEE Advanced Problems",
    "prompt": "For positive x,y with xy=16, find the minimum of x+y.",
    "options": [
      "4",
      "6",
      "8",
      "16"
    ],
    "correct_index": 2,
    "explanation": "AM–GM gives x+y≥2√xy=8, with equality at x=y=4.",
    "published": true
  },
  {
    "id": "c9e658bd-127f-54a4-a473-ac33e9cc43b1",
    "course": "jee",
    "topic": "JEE Advanced Problems",
    "prompt": "Let f(x)=x³−3x. How many distinct real solutions does f(x)=2 have?",
    "options": [
      "1",
      "2",
      "3",
      "4"
    ],
    "correct_index": 1,
    "explanation": "x³−3x−2=(x−2)(x+1)². Two distinct roots: 2 and −1.",
    "published": true
  },
  {
    "id": "509f641f-4798-500a-ba22-04e3d5348ee1",
    "course": "jee",
    "topic": "JEE Advanced Problems",
    "prompt": "If α and β are roots of x²−3x+1=0, evaluate α³+β³.",
    "options": [
      "9",
      "12",
      "18",
      "27"
    ],
    "correct_index": 2,
    "explanation": "α³+β³=(α+β)³−3αβ(α+β)=27−9=18.",
    "published": true
  }
];
