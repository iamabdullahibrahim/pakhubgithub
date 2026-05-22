const express = require('express');
const cors = require('cors');
const path = require('path');
const { init } = require('./db');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const repoRoutes = require('./routes/repos');
const fileRoutes = require('./routes/files');
const issueRoutes = require('./routes/issues');
const pullRoutes = require('./routes/pulls');
const searchRoutes = require('./routes/search');
const activityRoutes = require('./routes/activities');
const notificationRoutes = require('./routes/notifications');
const reactionRoutes = require('./routes/reactions');
const watcherRoutes = require('./routes/watchers');
const labelRoutes = require('./routes/labels');
const milestoneRoutes = require('./routes/milestones');
const releaseRoutes = require('./routes/releases');
const wikiRoutes = require('./routes/wiki');
const projectRoutes = require('./routes/projects');
const reviewRoutes = require('./routes/reviews');
const historyRoutes = require('./routes/history');
const webhookRoutes = require('./routes/webhooks');
const templateRoutes = require('./routes/templates');
const starredRoutes = require('./routes/starred');
const gistRoutes = require('./routes/gists');
const codeSearchRoutes = require('./routes/codeSearch');
const diffRoutes = require('./routes/diff');
const savedReplyRoutes = require('./routes/savedReplies');
const tokenRoutes = require('./routes/tokens');
const notificationSettingsRoutes = require('./routes/notificationSettings');
const branchRoutes = require('./routes/branches');
const discussionRoutes = require('./routes/discussions');
const pulseRoutes = require('./routes/pulse');
const organizationRoutes = require('./routes/organizations');
const workflowRoutes = require('./routes/workflows');
const pageRoutes = require('./routes/pages');
const dependencyRoutes = require('./routes/dependencies');
const codeownerRoutes = require('./routes/codeowners');
const statusRoutes = require('./routes/statuses');
const branchProtectionRoutes = require('./routes/branchProtection');
const deployKeyRoutes = require('./routes/deployKeys');
const topicRoutes = require('./routes/topics');
const advancedSearchRoutes = require('./routes/advancedSearch');
const insightRoutes = require('./routes/insights');
const securityAdvisoryRoutes = require('./routes/securityAdvisories');
const collaboratorRoutes = require('./routes/collaborators');
const licenseRoutes = require('./routes/licenses');
const tagRoutes = require('./routes/tags');
const actionsSecretRoutes = require('./routes/actionsSecrets');
const communityProfileRoutes = require('./routes/communityProfile');
const rulesetRoutes = require('./routes/rulesets');
const actionsRunnerRoutes = require('./routes/actionsRunners');
const environmentRoutes = require('./routes/environments');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/repos', repoRoutes);
app.use('/api/repos', fileRoutes);
app.use('/api/repos', issueRoutes);
app.use('/api/repos', pullRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reactions', reactionRoutes);
app.use('/api/repos', watcherRoutes);
app.use('/api/repos', labelRoutes);
app.use('/api/repos', milestoneRoutes);
app.use('/api/repos', releaseRoutes);
app.use('/api/repos', wikiRoutes);
app.use('/api/repos', projectRoutes);
app.use('/api/repos', reviewRoutes);
app.use('/api/repos', historyRoutes);
app.use('/api/repos', webhookRoutes);
app.use('/api/repos', templateRoutes);
app.use('/api/starred', starredRoutes);
app.use('/api/gists', gistRoutes);
app.use('/api/repos', codeSearchRoutes);
app.use('/api/repos', diffRoutes);
app.use('/api/saved-replies', savedReplyRoutes);
app.use('/api/tokens', tokenRoutes);
app.use('/api/notifications', notificationSettingsRoutes);
app.use('/api/repos', branchRoutes);
app.use('/api/repos', discussionRoutes);
app.use('/api/repos', pulseRoutes);
app.use('/api/organizations', organizationRoutes);
app.use('/api/repos', workflowRoutes);
app.use('/api/repos', pageRoutes);
app.use('/api/repos', dependencyRoutes);
app.use('/api/repos', codeownerRoutes);
app.use('/api/repos', statusRoutes);
app.use('/api/repos', branchProtectionRoutes);
app.use('/api/repos', deployKeyRoutes);
app.use('/api/repos', topicRoutes);
app.use('/api/repos', advancedSearchRoutes);
app.use('/api/repos', insightRoutes);
app.use('/api/repos', securityAdvisoryRoutes);
app.use('/api/repos', collaboratorRoutes);
app.use('/api/repos', licenseRoutes);
app.use('/api/repos', tagRoutes);
app.use('/api/repos', actionsSecretRoutes);
app.use('/api/repos', communityProfileRoutes);
app.use('/api/repos', rulesetRoutes);
app.use('/api/repos', actionsRunnerRoutes);
app.use('/api/repos', environmentRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'PakHub is running! 🇵🇰' });
});

app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
});

init().then(() => {
  app.listen(PORT, () => {
    console.log(`PakHub server running on port ${PORT} 🇵🇰`);
  });
});
