import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastProvider } from './components/Toast';
import ParticlesBackground from './components/ParticlesBackground';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NewRepo from './pages/NewRepo';
import RepoView from './pages/RepoView';
import Issues from './pages/Issues';
import IssueDetail from './pages/IssueDetail';
import NewIssue from './pages/NewIssue';
import PullRequests from './pages/PullRequests';
import PullRequestDetail from './pages/PullRequestDetail';
import NewPullRequest from './pages/NewPullRequest';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import SearchResults from './pages/SearchResults';
import FileView from './pages/FileView';
import Explore from './pages/Explore';
import CodeEditor from './pages/CodeEditor';
import FileHistory from './pages/FileHistory';
import Labels from './pages/Labels';
import Milestones from './pages/Milestones';
import Releases from './pages/Releases';
import Wiki from './pages/Wiki';
import ProjectsList from './pages/ProjectsList';
import ProjectBoard from './pages/ProjectBoard';
import WebhookSettings from './components/WebhookSettings';
import TemplateSettings from './components/TemplateSettings';
import StarredRepos from './pages/StarredRepos';
import Gists from './pages/Gists';
import GistDetail from './pages/GistDetail';
import CodeSearch from './pages/CodeSearch';
import DiffView from './pages/DiffView';
import SavedReplies from './pages/SavedReplies';
import AccessTokens from './pages/AccessTokens';
import Branches from './pages/Branches';
import Discussions from './pages/Discussions';
import DiscussionDetail from './pages/DiscussionDetail';
import Pulse from './pages/Pulse';
import Organizations from './pages/Organizations';
import OrganizationView from './pages/OrganizationView';
import Workflows from './pages/Workflows';
import PagesSettings from './pages/PagesSettings';
import Dependencies from './pages/Dependencies';
import Codeowners from './pages/Codeowners';
import CommitStatuses from './pages/CommitStatuses';
import BranchProtection from './pages/BranchProtection';
import DeployKeys from './pages/DeployKeys';
import Topics from './pages/Topics';
import AdvancedSearch from './pages/AdvancedSearch';
import Insights from './pages/Insights';
import SecurityAdvisories from './pages/SecurityAdvisories';
import CollaboratorsPage from './pages/CollaboratorsPage';
import LicensePage from './pages/LicensePage';
import TagsPage from './pages/TagsPage';
import ActionsSecrets from './pages/ActionsSecrets';
import CommunityProfile from './pages/CommunityProfile';
import Rulesets from './pages/Rulesets';
import ActionsRunners from './pages/ActionsRunners';
import Environments from './pages/Environments';
import NotFound from './pages/NotFound';

function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <ToastProvider>
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-dark-900 transition-colors duration-300">
        <ParticlesBackground />
        <Navbar />
        <main className="flex-1 relative z-10">
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/explore" element={<Explore />} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/new" element={<ProtectedRoute><NewRepo /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                <Route path="/search" element={<SearchResults />} />
                <Route path="/:username" element={<Profile />} />
                <Route path="/:owner/:name" element={<RepoView />} />
                <Route path="/:owner/:name/blob/*" element={<FileView />} />
                <Route path="/:owner/:name/issues" element={<Issues />} />
                <Route path="/:owner/:name/issues/new" element={<ProtectedRoute><NewIssue /></ProtectedRoute>} />
                <Route path="/:owner/:name/issues/:id" element={<IssueDetail />} />
                <Route path="/:owner/:name/pulls" element={<PullRequests />} />
                <Route path="/:owner/:name/pulls/new" element={<ProtectedRoute><NewPullRequest /></ProtectedRoute>} />
                <Route path="/:owner/:name/pulls/:id" element={<PullRequestDetail />} />
                <Route path="/:owner/:name/edit" element={<ProtectedRoute><CodeEditor /></ProtectedRoute>} />
                <Route path="/:owner/:name/history" element={<FileHistory />} />
                <Route path="/:owner/:name/labels" element={<ProtectedRoute><Labels /></ProtectedRoute>} />
                <Route path="/:owner/:name/milestones" element={<ProtectedRoute><Milestones /></ProtectedRoute>} />
                <Route path="/:owner/:name/releases" element={<Releases />} />
                <Route path="/:owner/:name/wiki" element={<Wiki />} />
                <Route path="/:owner/:name/projects/:projectId" element={<ProjectBoard />} />
                <Route path="/:owner/:name/webhooks" element={<ProtectedRoute><WebhookSettings /></ProtectedRoute>} />
                <Route path="/:owner/:name/code-search" element={<CodeSearch />} />
                <Route path="/:owner/:name/diff" element={<DiffView />} />
                <Route path="/:owner/:name/branches" element={<Branches />} />
                <Route path="/:owner/:name/discussions" element={<Discussions />} />
                <Route path="/:owner/:name/discussions/:id" element={<DiscussionDetail />} />
                <Route path="/:owner/:name/pulse" element={<Pulse />} />
                <Route path="/:owner/:name/actions" element={<Workflows />} />
                <Route path="/:owner/:name/pages" element={<PagesSettings />} />
                <Route path="/:owner/:name/dependencies" element={<Dependencies />} />
                <Route path="/:owner/:name/codeowners" element={<Codeowners />} />
                <Route path="/:owner/:name/status/:sha" element={<CommitStatuses />} />
                <Route path="/:owner/:name/branch-protection" element={<BranchProtection />} />
                <Route path="/:owner/:name/deploy-keys" element={<DeployKeys />} />
                <Route path="/:owner/:name/topics" element={<Topics />} />
                <Route path="/:owner/:name/advanced-search" element={<AdvancedSearch />} />
                <Route path="/:owner/:name/insights" element={<Insights />} />
                <Route path="/:owner/:name/security-advisories" element={<SecurityAdvisories />} />
                <Route path="/:owner/:name/collaborators" element={<CollaboratorsPage />} />
                <Route path="/:owner/:name/license" element={<LicensePage />} />
                <Route path="/:owner/:name/tags" element={<TagsPage />} />
                <Route path="/:owner/:name/actions/secrets" element={<ActionsSecrets />} />
                <Route path="/:owner/:name/community" element={<CommunityProfile />} />
                <Route path="/:owner/:name/rulesets" element={<Rulesets />} />
                <Route path="/:owner/:name/actions/runners" element={<ActionsRunners />} />
                <Route path="/:owner/:name/environments" element={<Environments />} />
                <Route path="/organizations" element={<Organizations />} />
                <Route path="/organizations/:name" element={<OrganizationView />} />
                <Route path="/:owner/:name/templates" element={<ProtectedRoute><TemplateSettings /></ProtectedRoute>} />
                <Route path="/starred" element={<ProtectedRoute><StarredRepos /></ProtectedRoute>} />
                <Route path="/gists" element={<Gists />} />
                <Route path="/gists/:id" element={<GistDetail />} />
                <Route path="/saved-replies" element={<ProtectedRoute><SavedReplies /></ProtectedRoute>} />
                <Route path="/tokens" element={<ProtectedRoute><AccessTokens /></ProtectedRoute>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </PageTransition>
          </AnimatePresence>
        </main>
        <Footer />
      </div>
    </ToastProvider>
  );
}
