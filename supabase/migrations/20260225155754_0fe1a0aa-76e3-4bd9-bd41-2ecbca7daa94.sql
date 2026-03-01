
-- Tighten quiz_submissions policies
DROP POLICY "Anyone can insert quiz submissions" ON public.quiz_submissions;
CREATE POLICY "Authenticated can insert quiz submissions"
  ON public.quiz_submissions FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY "Anyone can read quiz submissions" ON public.quiz_submissions;
CREATE POLICY "Authenticated can read quiz submissions"
  ON public.quiz_submissions FOR SELECT
  TO authenticated
  USING (true);

-- Tighten quizzes policies  
DROP POLICY "Anyone can read quizzes by code" ON public.quizzes;
CREATE POLICY "Authenticated can read quizzes"
  ON public.quizzes FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY "Backend can insert quizzes" ON public.quizzes;
CREATE POLICY "Authenticated can insert quizzes"
  ON public.quizzes FOR INSERT
  TO authenticated
  WITH CHECK (quiz_code IS NOT NULL AND length(quiz_code) = 6);

-- Tighten students policies
DROP POLICY "Anyone can read students" ON public.students;
CREATE POLICY "Authenticated can read students"
  ON public.students FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY "Anyone can insert students" ON public.students;
CREATE POLICY "Admins can insert students"
  ON public.students FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY "Anyone can update students" ON public.students;
CREATE POLICY "Admins can update students"
  ON public.students FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY "Anyone can delete students" ON public.students;
CREATE POLICY "Admins can delete students"
  ON public.students FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
