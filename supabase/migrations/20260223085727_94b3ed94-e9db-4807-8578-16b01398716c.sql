
-- Table to store quiz submissions from students
CREATE TABLE public.quiz_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE NOT NULL,
  student_name TEXT NOT NULL,
  student_roll TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 20,
  passed BOOLEAN GENERATED ALWAYS AS (score >= 16) STORED,
  attendance_marked BOOLEAN GENERATED ALWAYS AS (score >= 16) STORED,
  violations INTEGER NOT NULL DEFAULT 0,
  auto_submitted BOOLEAN NOT NULL DEFAULT false,
  submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.quiz_submissions ENABLE ROW LEVEL SECURITY;

-- Anyone can read submissions (faculty needs this)
CREATE POLICY "Anyone can read quiz submissions"
ON public.quiz_submissions FOR SELECT USING (true);

-- Anyone can insert submissions (students aren't authenticated yet)
CREATE POLICY "Anyone can insert quiz submissions"
ON public.quiz_submissions FOR INSERT WITH CHECK (true);
