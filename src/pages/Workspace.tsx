import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Menu, Home, FileText, MessageCircle, GraduationCap, BarChart2, Youtube, Settings as SettingsIcon, PanelLeft, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { supabase } from "@/integrations/supabase/client";
import SourceSelector from "@/components/workspace/SourceSelector";
import PdfViewer from "@/components/workspace/PdfViewer";
import QuizPanel from "@/components/workspace/QuizPanel";
import ChatUI from "@/components/workspace/ChatUI";
import ProgressMiniDashboard from "@/components/workspace/ProgressMiniDashboard";
import YouTubeRecommender from "@/components/workspace/YouTubeRecommender";

const Workspace = () => {
  const [selectedPdfId, setSelectedPdfId] = useState<string | null>(null);
  const [scope, setScope] = useState<"all" | "selected">("all");
  const [activeTab, setActiveTab] = useState<"read" | "practice" | "videos">("read");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem("sidebarCollapsed") === "true";
    } catch {
      return false;
    }
  });
  const navigate = useNavigate();
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {}
    navigate("/login");
  };

  useEffect(() => {
    try {
      localStorage.setItem("sidebarCollapsed", String(isSidebarCollapsed));
    } catch {}
  }, [isSidebarCollapsed]);

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card px-3 sm:px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Sheet>
            <SheetTrigger asChild className="lg:hidden flex-shrink-0">
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-full sm:w-80 p-0">
              <div className="p-4 border-b">
                <h2 className="font-heading font-semibold">PDF Library</h2>
              </div>
              <div className="p-4">
                <SourceSelector
                  selectedPdfId={selectedPdfId}
                  onSelectPdf={setSelectedPdfId}
                  scope={scope}
                  onScopeChange={setScope}
                />
              </div>
            </SheetContent>
          </Sheet>
          {/* Desktop sidebar toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:inline-flex h-9 w-9"
            aria-label="Toggle sidebar"
            aria-controls="pdf-sidebar"
            aria-expanded={!isSidebarCollapsed}
            onClick={() => setIsSidebarCollapsed((v) => !v)}
          >
            <PanelLeft className="h-5 w-5" />
          </Button>
          
          <Link to="/" className="flex items-center gap-1.5 sm:gap-2 hover:opacity-80 transition-opacity min-w-0">
            <Home className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
            <h1 className="font-heading font-bold text-base sm:text-lg truncate">SmartRevise</h1>
          </Link>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <div className="hidden sm:flex items-center gap-1">
            <Button
              variant={activeTab === "read" ? "default" : "ghost"}
              size="sm"
              className={(activeTab === "read" ? "bg-primary text-primary-foreground " : "") + "flex items-center gap-2 px-3"}
              onClick={() => setActiveTab("read")}
              aria-label="PDF + Chat"
            >
              <FileText className="h-4 w-4" />
              <span className="text-xs sm:text-sm">Chat with PDF</span>
            </Button>
            <Button
              variant={activeTab === "practice" ? "default" : "ghost"}
              size="sm"
              className={(activeTab === "practice" ? "bg-primary text-primary-foreground " : "") + "flex items-center gap-2 px-3"}
              onClick={() => setActiveTab("practice")}
              aria-label="Quiz + Progress"
            >
              <GraduationCap className="h-4 w-4" />
              <span className="text-xs sm:text-sm">RevisePro</span>
            </Button>
            <Button
              variant={activeTab === "videos" ? "default" : "ghost"}
              size="sm"
              className={(activeTab === "videos" ? "bg-primary text-primary-foreground " : "") + "flex items-center gap-2 px-3"}
              onClick={() => setActiveTab("videos")}
              aria-label="Videos"
            >
              <Youtube className="h-4 w-4" />
              <span className="text-xs sm:text-sm">EduClips</span>
            </Button>
          </div>
          <Button variant="ghost" size="sm" asChild className="flex items-center gap-2 px-3 text-xs sm:text-sm">
            <Link to="/settings">
              <SettingsIcon className="h-4 w-4" />
              <span>Settings</span>
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="flex items-center gap-2 px-3 text-xs sm:text-sm"
            onClick={handleLogout}
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </Button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - PDF Library (Desktop) */}
        <aside
          id="pdf-sidebar"
          className={`hidden lg:block ${isSidebarCollapsed ? "w-0 border-r-0 overflow-hidden" : "w-64 xl:w-80"} border-r bg-card overflow-y-auto flex-shrink-0 transition-all duration-300 ease-in-out`}
          aria-hidden={isSidebarCollapsed}
        >
          <div className="p-3 xl:p-4 border-b">
            <h2 className="font-heading font-semibold text-sm xl:text-base">PDF Library</h2>
          </div>
          <div className="p-3 xl:p-4">
            <SourceSelector
              selectedPdfId={selectedPdfId}
              onSelectPdf={setSelectedPdfId}
              scope={scope}
              onScopeChange={setScope}
            />
          </div>
        </aside>

        {/* Center Pane - Tabbed Interface */}
        <main className={`overflow-hidden min-w-0 transition-[width] duration-300 ease-in-out ${isSidebarCollapsed ? "flex-1" : "flex-1"}`}>
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="h-full flex flex-col transition-all">
            <div className="border-b bg-card px-2 sm:px-4 sm:hidden">
              <TabsList className="h-10 sm:h-12 bg-transparent w-full sm:w-auto justify-start overflow-x-auto">
                <TabsTrigger 
                  value="read" 
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs sm:text-sm px-3 sm:px-4 whitespace-nowrap flex items-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  <span className="hidden xs:inline">PDF + Chat</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="practice" 
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs sm:text-sm px-3 sm:px-4 whitespace-nowrap flex items-center gap-2"
                >
                  <GraduationCap className="h-4 w-4" />
                  <span className="hidden xs:inline">Quiz + Progress</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="videos" 
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs sm:text-sm px-3 sm:px-4 whitespace-nowrap flex items-center gap-2"
                >
                  <Youtube className="h-4 w-4" />
                  <span className="hidden xs:inline">Videos</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-hidden">
              {/* Read Mode: PDF + Chat split view */}
              <TabsContent value="read" className="h-full m-0 p-0">
                <ResizablePanelGroup direction="horizontal">
                  <ResizablePanel minSize={35} defaultSize={55} className="overflow-hidden">
                    <PdfViewer pdfId={selectedPdfId} />
                  </ResizablePanel>
                  <ResizableHandle withHandle />
                  <ResizablePanel minSize={30} defaultSize={45} className="overflow-hidden">
                    <ChatUI selectedPdfId={selectedPdfId} />
                  </ResizablePanel>
                </ResizablePanelGroup>
              </TabsContent>

              {/* Practice Mode: Quiz + Progress split view */}
              <TabsContent value="practice" className="h-full m-0 p-0">
                <ResizablePanelGroup direction="horizontal">
                  <ResizablePanel minSize={40} defaultSize={60} className="overflow-hidden">
                    <QuizPanel scope={scope} selectedPdfId={selectedPdfId} />
                  </ResizablePanel>
                  <ResizableHandle withHandle />
                  <ResizablePanel minSize={30} defaultSize={40} className="overflow-hidden">
                    <div className="h-full overflow-auto p-4">
                      <h2 className="font-heading font-bold text-xl mb-4 flex items-center gap-2">
                        <BarChart2 className="h-5 w-5" />
                        <span>Progress</span>
                      </h2>
                      <ProgressMiniDashboard />
                    </div>
                  </ResizablePanel>
                </ResizablePanelGroup>
              </TabsContent>

              {/* Videos: separate section with dynamic recommendations */}
              <TabsContent value="videos" className="h-full m-0 p-0">
                <YouTubeRecommender selectedPdfId={selectedPdfId} scope={scope} />
              </TabsContent>
            </div>
          </Tabs>
        </main>

        {/* Right Sidebar removed in favor of split views */}
      </div>
    </div>
  );
};

export default Workspace;
