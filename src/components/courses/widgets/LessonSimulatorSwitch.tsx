"use client";

import React from "react";
import type { SimulatorKey } from "@/data/courses/curriculumTypes";
import {
  LinearProgrammingSimulator,
  SequenceConvergenceSimulator,
  VDiagramSimulator,
  BarycenterSimulator,
  BayesTreeSimulator,
} from "./QuantWidgets";
import {
  VietnameseWordTester,
  RhetoricIdentifierWidget,
  LiteraryGenreMatrixWidget,
  ReadingTrapAnalyzerWidget,
  EnglishTransformWidget,
  ScienceSelectorWidget,
} from "./QualElectiveWidgets";
import { IntegralRevolutionWidget } from "./math3d/IntegralRevolutionWidget";

export function LessonSimulatorSwitch({
  simulatorKey,
  isPrint = false,
}: {
  simulatorKey: SimulatorKey;
  isPrint?: boolean;
}) {
  switch (simulatorKey) {
    case "linear-programming":
      return <LinearProgrammingSimulator />;
    case "sequence-convergence":
      return <SequenceConvergenceSimulator />;
    case "v-diagram":
      return <VDiagramSimulator />;
    case "barycenter":
      return <BarycenterSimulator />;
    case "integral-area":
      return <IntegralRevolutionWidget isPrint={isPrint} />;
    case "bayes-tree":
      return <BayesTreeSimulator />;
    case "vietnamese-word-tester":
      return <VietnameseWordTester />;
    case "rhetoric-identifier":
      return <RhetoricIdentifierWidget />;
    case "literary-genre-matrix":
      return <LiteraryGenreMatrixWidget />;
    case "reading-trap-analyzer":
      return <ReadingTrapAnalyzerWidget />;
    case "english-transform":
      return <EnglishTransformWidget />;
    case "science-selector":
      return <ScienceSelectorWidget />;
  }
}
