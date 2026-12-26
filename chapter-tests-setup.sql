-- IITian Ajay Maths Academy: chapter practice and self-tests.
-- Run once in Supabase SQL Editor (Database). Safe to rerun.
-- Does not change authentication, existing progress, PDFs or registration.
begin;
create table if not exists public.academy_questions (
 id uuid primary key default gen_random_uuid(),
 course text not null check(course in ('class11','class12','jee')),
 topic text not null check(char_length(trim(topic)) between 1 and 120),
 prompt text not null check(char_length(trim(prompt)) between 1 and 2000),
 options text[] not null check(array_ndims(options)=1 and array_lower(options,1)=1 and cardinality(options)=4 and array_position(options,null) is null
   and char_length(trim(options[1])) between 1 and 500 and char_length(trim(options[2])) between 1 and 500
   and char_length(trim(options[3])) between 1 and 500 and char_length(trim(options[4])) between 1 and 500
   and options[1]<>options[2] and options[1]<>options[3] and options[1]<>options[4]
   and options[2]<>options[3] and options[2]<>options[4] and options[3]<>options[4]),
 correct_index integer not null check(correct_index between 0 and 3),
 explanation text not null check(char_length(trim(explanation)) between 1 and 4000),
 published boolean not null default false,
 created_at timestamptz not null default now()
);
create index if not exists academy_questions_chapter_idx on public.academy_questions(course,topic,published);
alter table public.academy_questions enable row level security;
revoke all on public.academy_questions from public,anon,authenticated;
grant select on public.academy_questions to anon,authenticated;
grant insert,update,delete on public.academy_questions to authenticated;
drop policy if exists "Public reads published questions" on public.academy_questions;
create policy "Public reads published questions" on public.academy_questions for select to anon,authenticated using(published);
drop policy if exists "Academy admins manage questions" on public.academy_questions;
create policy "Academy admins manage questions" on public.academy_questions for all to authenticated
 using(exists(select 1 from public.academy_admins a where a.user_id=(select auth.uid())))
 with check(exists(select 1 from public.academy_admins a where a.user_id=(select auth.uid())));
alter table public.student_quiz_attempts
 add column if not exists topic text check(topic is null or char_length(trim(topic)) between 1 and 120),
 add column if not exists attempt_mode text not null default 'practice' check(attempt_mode in ('practice','test')),
 add column if not exists duration_seconds integer check(duration_seconds is null or duration_seconds between 0 and 36000);
-- Existing private score policies are unchanged. Seed original study MCQs.
insert into public.academy_questions(id,course,topic,prompt,options,correct_index,explanation,published) values
('10bdbc91-1a63-5bad-a0b4-bfa1499094dd','class11','Sets','If A = {1, 3, 5} and B = {3, 4, 5}, what is A ∩ B?',array['{1, 4}','{3, 5}','{1, 3, 4, 5}','∅'],1,'The intersection contains elements common to both sets: 3 and 5.',true),
('b6b04779-a831-5f04-bedf-531b01e3511c','class11','Sets','How many proper subsets does a set containing 4 distinct elements have?',array['8','14','15','16'],2,'There are 2⁴ = 16 subsets; remove the set itself to obtain 15 proper subsets.',true),
('a84f0770-6b01-5475-90b6-bdcd78d2c2f0','class11','Sets','In a class of 40 students, 23 study physics, 19 study chemistry and 8 study both. How many study neither?',array['6','8','12','14'],0,'Physics or chemistry: 23 + 19 − 8 = 34. Neither: 40 − 34 = 6.',true),
('59fd2f90-6958-5669-8aea-30db82013d04','class11','Sets','If U = {1, 2, 3, 4, 5, 6} and A = {2, 4, 6}, find Aᶜ relative to U.',array['{2, 4, 6}','{1, 2, 3}','{1, 3, 5}','∅'],2,'The complement consists of the elements of U that do not belong to A.',true),
('db59fe10-d84f-5011-b724-b06c6c252f9e','class11','Sets','For any sets A and B, which expression is equal to (A ∪ B)ᶜ?',array['Aᶜ ∪ Bᶜ','Aᶜ ∩ Bᶜ','A ∩ B','Aᶜ ∩ B'],1,'De Morgan’s law gives (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ.',true),
('e3d11869-e365-5351-9bcc-c11790661b1f','class11','Relations & Functions','Find the real domain of f(x) = √(5 − x).',array['[5, ∞)','(−∞, 5]','ℝ','[0, 5]'],1,'The radicand must be nonnegative: 5 − x ≥ 0, hence x ≤ 5.',true),
('5dbc5c09-bf7b-569d-a06a-a885718eabe5','class11','Relations & Functions','If f(x) = 2x − 1 and g(x) = x², find (f ∘ g)(3).',array['11','25','17','35'],2,'First g(3) = 9, then f(9) = 18 − 1 = 17.',true),
('3b9404c5-dbdb-5adf-a97c-991bdc49d672','class11','Relations & Functions','If |A| = 3 and |B| = 4, how many ordered pairs are in A × B?',array['7','12','81','64'],1,'Pick one of 3 elements from A and one of 4 from B: 3 × 4 = 12.',true),
('d388f45b-976c-5005-8378-0711e19cf1dd','class11','Trigonometric Functions','Evaluate sin(150°).',array['−1/2','√3/2','1/2','−√3/2'],2,'150° = 180° − 30°; sine is positive in quadrant II, so sin 150° = 1/2.',true),
('4ed772e6-e159-554b-92dc-44aa7fd72e66','class11','Trigonometric Functions','If tan θ = 3/4 and θ is acute, find sec θ.',array['5/4','4/5','3/5','7/4'],0,'sec²θ = 1 + tan²θ = 1 + 9/16 = 25/16. Use the positive root.',true),
('d83b1686-23fc-5a48-ba8f-d069aed24f30','class11','Trigonometric Functions','How many solutions does cos x = 0 have on [0, 2π)?',array['0','1','2','4'],2,'The solutions are π/2 and 3π/2.',true),
('c5a69d40-8ec6-52b0-b049-df10beb6cc6d','class11','Complex Numbers & Quadratic Equations','Find |3 − 4i|.',array['1','7','25','5'],3,'The modulus is √(3² + (−4)²) = 5.',true),
('11f6a94c-7805-5667-8679-618502a00bba','class11','Complex Numbers & Quadratic Equations','Simplify (2 + i)(2 − i).',array['3','4','5','4i'],2,'Use (a+b)(a−b) = a²−b² and i² = −1: 4 − (−1) = 5.',true),
('2f89073d-73ca-59d6-b609-1afca12fefd0','class11','Complex Numbers & Quadratic Equations','If x² − 6x + 13 = 0, which pair gives the roots?',array['3 ± 2i','−3 ± 2i','3 ± 4i','2 ± 3i'],0,'The discriminant is 36 − 52 = −16. The roots are (6 ± 4i)/2 = 3 ± 2i.',true),
('24233e1a-e6df-50dd-b9af-2137c2bd347d','class11','Linear Inequalities','Solve 3x − 4 < 8.',array['x < 4','x > 4','x ≤ 4','x < 12'],0,'Add 4 to both sides, then divide by 3: 3x < 12 implies x < 4.',true),
('ac490fc4-5dcc-5591-84e1-25437501f736','class11','Linear Inequalities','Solve −5x ≥ 15.',array['x ≥ −3','x ≤ −3','x ≥ 3','x ≤ 3'],1,'Dividing by −5 reverses the inequality, giving x ≤ −3.',true),
('bed5702c-9720-534d-ad9e-019578637adc','class11','Linear Inequalities','Which interval satisfies −2 < x ≤ 3?',array['[−2, 3]','(−2, 3)','(−2, 3]','[−2, 3)'],2,'The lower endpoint is excluded and the upper endpoint is included.',true),
('307027a8-794b-555d-a91b-9822a69a2200','class11','Permutations & Combinations','How many ways can 4 distinct books be arranged on a shelf?',array['12','16','24','48'],2,'Arrange all four objects in order: 4! = 24.',true),
('034b7ae4-c6bc-5843-8c8e-4b69f73bde74','class11','Permutations & Combinations','In how many ways can a committee of 2 be selected from 6 people?',array['12','15','30','36'],1,'Order does not matter, so use ⁶C₂ = 6×5/2 = 15.',true),
('fe0e1859-edae-5e3d-8975-151a2ef9299c','class11','Permutations & Combinations','How many distinct arrangements are there of the letters in LEVEL?',array['20','30','60','120'],1,'Five letters, with L and E each repeated twice: 5!/(2!2!) = 30.',true),
('ddc11434-5857-5ce3-b7bd-33c3353e907c','class11','Binomial Theorem','Find the coefficient of x² in (1 + x)⁶.',array['6','12','15','30'],2,'The coefficient is ⁶C₂ = 6×5/2 = 15.',true),
('73b1291f-6c88-519b-80f9-0824844feebc','class11','Binomial Theorem','What is the constant term in (2x + 3)⁴?',array['16','24','64','81'],3,'Set x = 0: the constant term is 3⁴ = 81.',true),
('2b2b67c0-3114-55e2-9d36-752d9b884561','class11','Binomial Theorem','How many terms remain after expanding (x + y)⁸ in distinct monomials?',array['7','8','9','16'],2,'The powers of y range from 0 to 8, giving nine terms.',true),
('54a19c2e-a589-5eca-9841-aef039047fa1','class11','Sequences & Series','Find the 12th term of the AP 4, 7, 10, …',array['33','34','37','40'],2,'a₁ = 4 and d = 3; a₁₂ = 4 + 11×3 = 37.',true),
('e4a14742-8d35-59fe-9504-a04901173f21','class11','Sequences & Series','Find the sum of the first 8 positive even integers.',array['56','64','72','80'],2,'2 + 4 + … + 16 = 8×9 = 72.',true),
('802577f1-5f0d-5159-9072-c62362ce2c60','class11','Sequences & Series','Evaluate the infinite GP 12 + 4 + 4/3 + …',array['15','16','18','24'],2,'The common ratio is 1/3, so S = 12/(1 − 1/3) = 18.',true),
('fc24fea8-e2bc-55a5-8fa4-342b80526095','class11','Straight Lines','Find the slope of the line through (2, 1) and (5, 7).',array['1/2','2','3','6'],1,'Slope = (7 − 1)/(5 − 2) = 6/3 = 2.',true),
('f0328cd9-943b-5919-a697-ece83596b6c3','class11','Straight Lines','Which line is perpendicular to y = 2x + 3?',array['y = 2x − 1','y = x/2 + 1','y = −x/2 + 4','y = −2x + 3'],2,'The perpendicular slope is the negative reciprocal, −1/2.',true),
('e27714d1-1ed8-5b76-b08a-57e0e2eccf23','class11','Straight Lines','Find the distance of (0, 0) from 3x + 4y − 10 = 0.',array['1','2','5','10'],1,'Distance = |−10|/√(3² + 4²) = 10/5 = 2.',true),
('1e7e0d5f-35d6-542d-881a-6fae4f9e13d1','class11','Conic Sections','Find the centre of x² + y² − 6x + 4y = 12.',array['(−3, 2)','(3, −2)','(6, −4)','(2, −3)'],1,'Complete squares: (x − 3)² + (y + 2)² = 25. The centre is (3, −2).',true),
('7d04b5ae-5911-5731-8ab4-a037870085fc','class11','Conic Sections','Find the focus of the parabola y² = 12x.',array['(0, 3)','(12, 0)','(3, 0)','(−3, 0)'],2,'Compare with y² = 4ax: a = 3. Its focus is (a, 0).',true),
('9751add2-a4db-5780-8bc5-623d8e5724eb','class11','Conic Sections','Find the eccentricity of x²/25 + y²/9 = 1.',array['3/5','4/5','5/4','16/25'],1,'a = 5, b = 3 and c = √(25 − 9) = 4, so e = c/a = 4/5.',true),
('19e19e78-cb5b-50a9-b143-148979e08f05','class11','Introduction to 3D Geometry','Find the midpoint of (1, 3, 5) and (5, 7, 9).',array['(2, 2, 2)','(3, 5, 7)','(6, 10, 14)','(4, 5, 6)'],1,'Average the corresponding coordinates: (3, 5, 7).',true),
('7b0a24c6-4f07-5d84-9367-e4e5db19d965','class11','Introduction to 3D Geometry','Find the distance between (1, 2, 3) and (3, 3, 5).',array['2','3','√7','5'],1,'The coordinate differences are 2, 1 and 2, so the distance is √9 = 3.',true),
('35e60370-5c8b-5abe-a250-20ce8cd891bd','class11','Introduction to 3D Geometry','Which point lies on the yz-plane?',array['(2, 0, 1)','(1, 2, 0)','(0, 3, −4)','(2, 1, 3)'],2,'Every point on the yz-plane has x = 0.',true),
('d9c09904-9bf9-53e1-b017-de646960bd3a','class11','Limits & Derivatives','Evaluate lim(x→4) (x² − 16)/(x − 4).',array['0','4','8','16'],2,'Factor (x² − 16) = (x − 4)(x + 4); the limit is 8.',true),
('781566a9-2303-5cf4-96b1-02217b3adb37','class11','Limits & Derivatives','Find d/dx of 5x³ − 2x.',array['15x² − 2','15x − 2','5x² − 2','15x³'],0,'Apply the power rule term by term: 15x² − 2.',true),
('f312a40c-c86f-57b1-9452-308f0d43c7de','class11','Limits & Derivatives','Find the slope of y = x² at x = −2.',array['−4','−2','2','4'],0,'The derivative is 2x; at x = −2 the slope equals −4.',true),
('834f897d-db65-5ddf-8a93-4df2e46559a7','class11','Statistics','Find the mean of 3, 5, 7 and 9.',array['5','6','7','8'],1,'Mean = (3 + 5 + 7 + 9)/4 = 24/4 = 6.',true),
('b0a55f20-97e6-5b00-b4cd-5e38803d1c65','class11','Statistics','Find the median of 9, 2, 7, 4, 5.',array['4','5','7','9'],1,'Sort: 2, 4, 5, 7, 9. The middle value is 5.',true),
('04399a9b-e0a7-5031-918e-f3d6693286ec','class11','Statistics','Find the population variance of 2, 4, 6.',array['2','8/3','4','16/3'],1,'Mean = 4. Squared deviations: 4, 0, 4. Variance = 8/3.',true),
('79cc805f-40ee-5ab9-b0a1-2093f7e47c1e','class11','Probability','A fair die is rolled once. Find the probability of a prime number.',array['1/6','1/3','1/2','2/3'],2,'The prime faces are 2, 3 and 5. Probability = 3/6 = 1/2.',true),
('c8bab149-e4e2-5221-9718-4aa31b83c5a9','class11','Probability','Two fair coins are tossed. What is the probability of exactly one head?',array['1/4','1/2','3/4','1'],1,'The equally likely outcomes HT and TH give 2 out of 4.',true),
('f668dbf6-9687-5f50-bc17-3ad42a6fc060','class11','Probability','If P(A) = 0.65, find P(Aᶜ).',array['0.25','0.35','0.65','1.65'],1,'The complement probability is 1 − 0.65 = 0.35.',true),
('bbbd563f-89cc-5d4b-9b71-700a6e6a905f','class12','Relations & Functions','Which function from ℝ to ℝ is bijective?',array['x²','eˣ','2x − 5','abs(x)'],2,'A nonconstant affine function on ℝ has exactly one preimage for every real output.',true),
('d28195cf-256a-5536-89ab-2309d1671d45','class12','Relations & Functions','If f(x) = 3x + 2, find f⁻¹(x).',array['(x + 2)/3','(x − 2)/3','3x − 2','1/(3x + 2)'],1,'Solve y = 3x + 2 for x to obtain (y − 2)/3.',true),
('fccc34a8-28bc-5fdd-aa5d-b8334a0353e8','class12','Relations & Functions','On ℤ, define aRb when a − b is even. Which statement holds?',array['R is only reflexive','R is only symmetric','R is an equivalence relation','R is not reflexive'],2,'It is reflexive, symmetric, and transitive because even integers are closed under negation and addition.',true),
('346b99aa-73f2-5ebf-982f-27331d4d1c60','class12','Inverse Trigonometric Functions','Evaluate arccos(−1/2).',array['−π/3','π/3','2π/3','4π/3'],2,'The principal range of arccos is [0, π]; 2π/3 has cosine −1/2.',true),
('f18093f8-9512-526e-98f2-8f8661b519d4','class12','Inverse Trigonometric Functions','Evaluate arctan(1).',array['0','π/6','π/4','π/2'],2,'The principal angle with tangent 1 is π/4.',true),
('3a9dba44-f2e1-5e92-8595-74c6b0c36641','class12','Inverse Trigonometric Functions','Evaluate arcsin( sin(5π/6) ).',array['5π/6','π/6','−π/6','π/3'],1,'sin(5π/6) = 1/2; the principal arcsin of 1/2 is π/6.',true),
('4ff42793-d229-586e-a6ff-5b6d714fb1ad','class12','Matrices','If A has order 3×2 and B has order 2×4, what is the order of AB?',array['2×2','3×4','4×3','3×2'],1,'The inner dimensions match. The product has the outer dimensions 3×4.',true),
('8f2cb2a0-31ac-5fb0-8ded-ffef915de943','class12','Matrices','If A = [[2, 1], [−1, 3]], find Aᵀ.',array['[[2, −1], [1, 3]]','[[2, 1], [−1, 3]]','[[3, 1], [−1, 2]]','[[−2, −1], [1, −3]]'],0,'Transposing interchanges rows and columns.',true),
('fb428f05-1bd4-5cf2-bd32-7f749b96f80e','class12','Matrices','For the identity matrix I of order n and any n×n matrix A, which statement holds?',array['AI = 0','IA = I','AI = IA = A','A + I = A'],2,'The identity matrix is the multiplicative identity.',true),
('7be18a22-6fee-5e24-8f6d-6e0995c9d549','class12','Matrices','If A = [[1, 0], [2, 1]], find A².',array['[[1, 0], [2, 1]]','[[1, 0], [4, 1]]','[[1, 0], [4, 2]]','[[2, 0], [4, 2]]'],1,'Multiply A by itself. The lower-left entry is 2×1 + 1×2 = 4.',true),
('817d1c8d-0cc2-5ae5-83df-c8e2a4e11117','class12','Matrices','If A is symmetric, which relation holds?',array['Aᵀ = −A','Aᵀ = A','A² = I','det A = 1'],1,'A symmetric matrix is defined by equality to its transpose.',true),
('4bfdca27-c35c-5927-9cdc-b901eca8a8a8','class12','Determinants','Find det [[4, 3], [2, 5]].',array['8','10','14','26'],2,'The determinant is 4×5 − 3×2 = 20 − 6 = 14.',true),
('d8d4cfb1-1906-5097-8d4a-b7f9f3605239','class12','Determinants','If two rows of a square matrix are equal, what is its determinant?',array['0','1','−1','Always positive'],0,'Interchanging equal rows leaves the matrix unchanged but changes the determinant sign, so det = 0.',true),
('2cadf987-e393-5b71-b7a7-d7a94c905c0b','class12','Determinants','If det A = 3 for a 3×3 matrix, find det(2A).',array['6','12','18','24'],3,'Each of the three rows is scaled by 2, giving 2³ det A = 24.',true),
('72302496-dc7c-52b8-aeb9-4ada0e9ccec5','class12','Continuity & Differentiability','For f(x) = kx when x < 2 and f(x) = 6 when x ≥ 2, find k for continuity at x = 2.',array['2','3','4','6'],1,'The left limit 2k must equal f(2) = 6, so k = 3.',true),
('6c645aee-24b2-5d1c-83d2-e6745fd36b0d','class12','Continuity & Differentiability','Find d/dx of e^(3x).',array['e^(3x)','3e^(3x)','3xe^(3x)','e^(x/3)'],1,'Use the chain rule: derivative of 3x is 3.',true),
('0306c327-f115-56dc-829d-dd43b660f342','class12','Continuity & Differentiability','Find d/dx of ln(x² + 1).',array['1/(x² + 1)','2/(x² + 1)','2x/(x² + 1)','ln(2x)'],2,'The chain rule gives (2x)/(x² + 1).',true),
('6ad36dd9-88f0-5444-bf7a-a33d5d3d2f2a','class12','Applications of Derivatives','On which interval is f(x) = x² − 4x increasing?',array['(−∞, 2)','(2, ∞)','(−∞, 0)','(0, 2)'],1,'f′(x) = 2x − 4 is positive exactly when x > 2.',true),
('d9b3c2d9-aa6f-57f3-85f3-af86176b3c60','class12','Applications of Derivatives','Find the maximum of −x² + 6x − 5 on ℝ.',array['2','3','4','5'],2,'Complete the square: −(x − 3)² + 4. Maximum = 4.',true),
('6460989d-21b0-5823-a67d-804109f0541a','class12','Applications of Derivatives','Find the slope of the tangent to y = x³ at x = 2.',array['4','6','8','12'],3,'dy/dx = 3x²; at x = 2 it equals 12.',true),
('9f279160-5b43-5cc9-8f30-f70e412128b0','class12','Integrals','Evaluate ∫ cos(2x) dx.',array['sin(2x) + C','½ sin(2x) + C','−½ sin(2x) + C','2 sin(2x) + C'],1,'Differentiating ½ sin(2x) gives cos(2x).',true),
('6e47a613-5702-5215-9a19-201ad6d64b06','class12','Integrals','Evaluate ∫₁³ 2x dx.',array['4','6','8','9'],2,'The antiderivative is x²; 9 − 1 = 8.',true),
('17a98f7d-67ce-586a-9c4f-88c2939884f0','class12','Integrals','Evaluate ∫ 1/x dx for x > 0.',array['x⁻² + C','ln x + C','−1/x + C','eˣ + C'],1,'The derivative of ln x on x > 0 is 1/x.',true),
('3a124b6d-5d3f-523b-bd16-30ce5e607ace','class12','Applications of Integrals','Find the area under y = 2x from x = 0 to x = 3.',array['3','6','9','18'],2,'∫₀³ 2x dx = [x²]₀³ = 9.',true),
('54cfe41d-30cd-5f51-ac0e-fc94cd97c0f1','class12','Applications of Integrals','Find the area between y = 4 and y = x² on 0 ≤ x ≤ 2.',array['8/3','16/3','4','8'],1,'Integrate the upper curve minus the lower: [4x − x³/3]₀² = 8 − 8/3 = 16/3.',true),
('c340935f-e687-58b7-8523-dc43afc011ec','class12','Applications of Integrals','Find the area bounded by y = x, the x-axis, x = 1 and x = 3.',array['2','3','4','8'],2,'∫₁³ x dx = (9 − 1)/2 = 4.',true),
('81936378-e65a-59ed-ad88-5b5fc8affce1','class12','Differential Equations','What is the order of d²y/dx² + 3dy/dx + y = 0?',array['0','1','2','3'],2,'The highest derivative is the second derivative.',true),
('1112255d-7626-5ada-8161-3dd5b43865d5','class12','Differential Equations','Solve dy/dx = 4x with y(0) = 1.',array['y = 4x² + 1','y = 2x² + 1','y = 2x + 1','y = 4x + 1'],1,'Integrate: y = 2x² + C; y(0) = 1 implies C = 1.',true),
('ff2eb100-7adb-5b49-bb57-123c27dba652','class12','Differential Equations','Solve dy/dx = −y with y(0) = 5.',array['5eˣ','5e^(−x)','−5x','e^(−5x)'],1,'The general solution is Ce^(−x); C = 5 from the initial condition.',true),
('d4a218b3-cd2c-5c52-85d4-70bd62d2e03a','class12','Vector Algebra','Evaluate (2, 1, −1) · (3, 0, 2).',array['2','4','6','8'],1,'The dot product is 2×3 + 1×0 − 1×2 = 4.',true),
('ff952e27-f631-5798-99dd-49563dbee830','class12','Vector Algebra','Find the magnitude of (2, −3, 6).',array['5','6','7','11'],2,'The magnitude is √(4 + 9 + 36) = 7.',true),
('e9df2a4b-abe9-5e49-8d4a-9e28faecc11a','class12','Vector Algebra','If two nonzero vectors have dot product zero, what is their angle?',array['0°','45°','90°','180°'],2,'Their dot product is |u||v|cos θ; hence cos θ = 0 and θ = 90°.',true),
('f8a69565-b562-59a5-abd2-1be128582248','class12','Three Dimensional Geometry','Which vector is parallel to d = (2, −1, 3)?',array['(4, 2, 6)','(−4, 2, −6)','(1, 2, 3)','(2, 1, −3)'],1,'The second vector equals −2d, so it is parallel.',true),
('0234a99d-1629-5973-8378-aaa079009bb7','class12','Three Dimensional Geometry','The line r = (1, 0, 2) + t(2, 1, −1) passes through which point at t = 1?',array['(2, 1, −1)','(3, 1, 1)','(1, 1, 3)','(3, 0, 2)'],1,'Substitute t = 1 and add corresponding coordinates.',true),
('a30a84c3-9ff6-5b10-b05a-c24905237b07','class12','Three Dimensional Geometry','Find the angle between directions (1, 0, 0) and (0, 1, 0).',array['0°','45°','90°','180°'],2,'The direction vectors have dot product zero and nonzero lengths.',true),
('842b3677-5df1-5908-8262-2274eb2f1b5f','class12','Linear Programming','Maximise Z = 3x + 2y subject to x, y ≥ 0 and x + y ≤ 4.',array['4','8','10','12'],3,'The vertices are (0, 0), (4, 0), (0, 4); Z is 0, 12, 8 respectively.',true),
('f7b07e8d-c375-58de-a029-f72c99bb8ff3','class12','Linear Programming','Which point is feasible for x ≥ 0, y ≥ 0 and 2x + y ≤ 6?',array['(3, 1)','(−1, 2)','(2, 2)','(4, 0)'],2,'Only (2, 2) satisfies nonnegativity and 2×2 + 2 = 6.',true),
('11a20ea5-cb62-532b-ae41-6aaf0aad5349','class12','Linear Programming','Minimise Z = x + 2y subject to x, y ≥ 0 and x + y ≥ 3.',array['0','2','3','6'],2,'Z ≥ x+y ≥ 3; equality occurs at (3, 0).',true),
('e80007bf-2d64-5871-8fad-3c0c9d004f5a','class12','Probability','If P(A ∩ B) = 0.18 and P(B) = 0.6, find P(A | B).',array['0.108','0.18','0.3','0.6'],2,'Use conditional probability: 0.18/0.6 = 0.3.',true),
('8e7353fe-38ef-50ef-adef-01e79abd8e28','class12','Probability','If A and B are independent, P(A)=0.4 and P(B)=0.5, find P(A ∩ B).',array['0.1','0.2','0.4','0.9'],1,'For independent events, multiply probabilities: 0.4×0.5 = 0.2.',true),
('10878fd6-27a0-5662-bd25-c96caa47b8f3','class12','Probability','A fair coin is tossed 3 times. Find the probability of exactly 2 heads.',array['1/8','1/4','3/8','1/2'],2,'There are ³C₂ = 3 favorable outcomes among 2³ = 8 outcomes.',true),
('60ed5a29-687f-504b-92a6-bdedea883c8d','jee','Algebra','If α, β are roots of x² − 8x + 12 = 0, evaluate α² + β².',array['28','40','52','64'],1,'α+β=8 and αβ=12; α²+β²=64−24=40.',true),
('09acd5bc-5160-5121-9ae0-0ee515a1a3bc','jee','Algebra','If z = 1 + i, find z⁴.',array['4','−4','4i','−4i'],1,'z²=2i; square again to get −4.',true),
('016a31e0-5a0c-5876-96cb-ba7c37bbb7a0','jee','Algebra','Find the number of integer solutions of x+y+z=7 with x,y,z≥0.',array['21','28','36','49'],2,'Stars and bars: choose two separators from 9 positions, ⁹C₂ = 36.',true),
('576007f6-eafa-54ab-923f-1d16929feb8c','jee','Algebra','The sum of the first n terms of an AP is Sₙ = 2n² + n. Find its fifth term.',array['13','17','19','21'],2,'a₅ = S₅ − S₄ = 55 − 36 = 19.',true),
('9406a740-2539-5f53-8633-7ba7c82e0b80','jee','Algebra','For a 2×2 matrix A with det A = 4, find det(A⁻¹).',array['−4','1/4','2','16'],1,'det(A⁻¹) = 1/det A for an invertible matrix.',true),
('8d7c36ac-e799-5487-8dfe-31c4a18f832a','jee','Calculus','Evaluate lim(x→0) (1 − cos 2x)/x², with x in radians.',array['0','1','2','4'],2,'Use 1−cos 2x = 2 sin²x. The limit is 2(sin x/x)² → 2.',true),
('eddac5d4-1d98-5ffb-ab94-a3b334e21415','jee','Calculus','Differentiate x ln x for x > 0.',array['ln x','ln x + 1','x + 1','1/x'],1,'Product rule gives ln x + x(1/x) = ln x + 1.',true),
('55bd9cd0-96fd-5ed5-a6ad-3d991be604d8','jee','Calculus','Evaluate ∫₀¹ 2x/(1+x²) dx.',array['1/2','1','ln 2','2 ln 2'],2,'Substitute u=1+x²; integral is [ln(1+x²)]₀¹=ln 2.',true),
('2a110082-423e-5bd4-9c2c-dcb2b9a63428','jee','Coordinate Geometry','Find the equation of the circle with diameter endpoints (0, 0) and (4, 0).',array['x²+y²=4','(x−2)²+y²=4','(x−4)²+y²=4','(x−2)²+y²=16'],1,'Centre is (2,0), radius is half the diameter, 2.',true),
('d30e0359-0663-5b64-bf8c-c2c2b673a583','jee','Coordinate Geometry','Find the equation of the tangent to x²+y²=13 at (2,3).',array['3x+2y=13','2x+3y=13','2x−3y=13','2x+3y=5'],1,'The tangent to a circle centred at the origin at (x₁,y₁) is xx₁+yy₁=r².',true),
('bdb3496d-2f27-5534-a845-4b247ea41a46','jee','Coordinate Geometry','Find the length of the latus rectum of y²=20x.',array['5','10','20','40'],2,'For y²=4ax, the latus rectum has length 4a=20.',true),
('fbbc89f3-1d3e-5baa-882a-b345052d76b6','jee','Trigonometry','Evaluate cos(π/3) + sin(π/6).',array['0','1/2','1','√3'],2,'Each term equals 1/2, so the sum is 1.',true),
('3d3057b4-43ea-59c9-8fc1-134a0969fb0b','jee','Trigonometry','How many solutions satisfy sin x = 1/2 on [0, 2π)?',array['1','2','3','4'],1,'The solutions are π/6 and 5π/6.',true),
('35e9a022-6702-51c1-9230-864117f2651d','jee','Trigonometry','If tan θ = 2, evaluate tan(2θ) where defined.',array['−4/3','4/3','2/3','−2'],0,'Use tan(2θ)=2 tan θ/(1−tan²θ)=4/(1−4)=−4/3.',true),
('7d570f1d-a894-51b3-a3e8-956a9b75e9f9','jee','Vector & 3D Geometry','Find the area of the parallelogram spanned by (2,0,0) and (0,4,0).',array['4','6','8','16'],2,'The area is the magnitude of the cross product (0,0,8), namely 8.',true),
('56a25d0a-f104-59c7-ac76-9ca54a47f46c','jee','Vector & 3D Geometry','Find the scalar triple product (1,0,0) · ((0,2,0) × (0,0,3)).',array['0','1','5','6'],3,'The cross product is (6,0,0), whose dot product with (1,0,0) is 6.',true),
('a62104be-bd3b-5680-b6ae-4757111881ff','jee','Vector & 3D Geometry','Which is a unit vector along (3,4,0)?',array['(3/4,1,0)','(3/5,4/5,0)','(4/5,3/5,0)','(3,4,1)'],1,'Divide by the magnitude √(9+16)=5.',true),
('194675a3-633b-5301-8a17-32cf6d08d45b','jee','Probability & Statistics','Two independent events have probabilities 1/3 and 1/4. Find the probability that neither occurs.',array['1/12','1/2','7/12','2/3'],1,'Complement probabilities multiply: (2/3)(3/4)=1/2.',true),
('664349cb-0c81-5c94-bd0f-5723558e50eb','jee','Probability & Statistics','A discrete random variable takes values 0 and 2, each with probability 1/2. Find its variance.',array['0','1','2','4'],1,'E(X)=1 and E(X²)=2, so variance=2−1²=1.',true),
('0cf74c9e-ea5f-56f9-af75-d4ed40538234','jee','Probability & Statistics','A box contains 3 red and 2 blue balls. Two are drawn without replacement. Find P(both red).',array['1/5','3/10','9/25','3/5'],1,'Multiply 3/5 by 2/4 = 6/20 = 3/10.',true),
('0b72408d-ce8a-52c8-81db-2121b864a824','jee','JEE Main Practice','If x+1/x=4 for x≠0, evaluate x²+1/x².',array['12','14','16','18'],1,'Squaring gives x²+2+1/x²=16, so subtract 2.',true),
('b49ebd08-1b51-5572-b3ed-1cfb17fbd4b9','jee','JEE Main Practice','Find the coefficient of x³ in (1+2x)⁴.',array['8','16','24','32'],3,'Use ⁴C₃·2³=4×8=32.',true),
('7bd6c458-e59e-5ac0-953b-b6a7d3025d9a','jee','JEE Main Practice','If f(x)=x²+1, find f(f(2)).',array['10','17','25','26'],3,'f(2)=5, then f(5)=26.',true),
('f37f77af-4bf2-5844-90f3-c7e053ac956b','jee','JEE Advanced Problems','For positive x,y with xy=16, find the minimum of x+y.',array['4','6','8','16'],2,'AM–GM gives x+y≥2√xy=8, with equality at x=y=4.',true),
('c9e658bd-127f-54a4-a473-ac33e9cc43b1','jee','JEE Advanced Problems','Let f(x)=x³−3x. How many distinct real solutions does f(x)=2 have?',array['1','2','3','4'],1,'x³−3x−2=(x−2)(x+1)². Two distinct roots: 2 and −1.',true),
('509f641f-4798-500a-ba22-04e3d5348ee1','jee','JEE Advanced Problems','If α and β are roots of x²−3x+1=0, evaluate α³+β³.',array['9','12','18','27'],2,'α³+β³=(α+β)³−3αβ(α+β)=27−9=18.',true)
on conflict(id) do nothing;
commit;
select 'PASS: chapter practice tables ready' as result, count(*) as published_questions from public.academy_questions where published;
