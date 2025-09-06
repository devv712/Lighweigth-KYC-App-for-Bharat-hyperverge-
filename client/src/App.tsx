import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/components/language-provider";
import { OfflineIndicator } from "@/components/offline-indicator";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import DocumentSelection from "@/pages/document-selection";
import DocumentCapture from "@/pages/document-capture";
import FaceVerification from "@/pages/face-verification";
import ReviewSubmission from "@/pages/review-submission";
import Success from "@/pages/success";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/documents" component={DocumentSelection} />
      <Route path="/capture/:documentType" component={DocumentCapture} />
      <Route path="/face" component={FaceVerification} />
      <Route path="/review" component={ReviewSubmission} />
      <Route path="/success" component={Success} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <OfflineIndicator />
          <Toaster />
          <Router />
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
