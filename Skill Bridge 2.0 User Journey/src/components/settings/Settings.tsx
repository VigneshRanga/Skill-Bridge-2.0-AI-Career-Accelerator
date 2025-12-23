import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Slider } from '../ui/slider';
import { Settings as SettingsIcon, User, Bell, Briefcase, Shield } from 'lucide-react';
import { toast } from 'sonner';

interface SettingsProps {
  user: any;
}

export default function Settings({ user }: SettingsProps) {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [jobAlerts, setJobAlerts] = useState(true);
  const [learningReminders, setLearningReminders] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [profileVisibility, setProfileVisibility] = useState('public');
  const [salaryMin, setSalaryMin] = useState([80]);

  const handleSave = () => {
    toast.success('Settings saved successfully!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Settings</h1>
        <p className="text-gray-600">Manage your account and preferences</p>
      </div>

      <Tabs defaultValue="account" className="space-y-4">
        <TabsList>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="career">Career Preferences</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
        </TabsList>

        {/* Account Settings */}
        <TabsContent value="account">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" defaultValue={user?.name} />
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" defaultValue={user?.email} disabled />
                  <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" placeholder="+1 (555) 123-4567" />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" placeholder="City, State" />
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="mb-4">Change Password</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <Input id="currentPassword" type="password" />
                  </div>
                  <div>
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input id="newPassword" type="password" />
                  </div>
                </div>
              </div>

              <Button onClick={handleSave}>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notification Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p>Email Notifications</p>
                  <p className="text-sm text-gray-600">Receive updates via email</p>
                </div>
                <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p>Job Alerts</p>
                  <p className="text-sm text-gray-600">New job matches and recommendations</p>
                </div>
                <Switch checked={jobAlerts} onCheckedChange={setJobAlerts} />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p>Learning Reminders</p>
                  <p className="text-sm text-gray-600">Reminders to continue your courses</p>
                </div>
                <Switch checked={learningReminders} onCheckedChange={setLearningReminders} />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p>Weekly Digest</p>
                  <p className="text-sm text-gray-600">Summary of your weekly progress</p>
                </div>
                <Switch checked={weeklyDigest} onCheckedChange={setWeeklyDigest} />
              </div>

              <div className="border-t pt-4">
                <Label>Email Frequency</Label>
                <Select defaultValue="daily">
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="realtime">Real-time</SelectItem>
                    <SelectItem value="daily">Daily Digest</SelectItem>
                    <SelectItem value="weekly">Weekly Summary</SelectItem>
                    <SelectItem value="never">Never</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={handleSave}>Save Preferences</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Career Preferences */}
        <TabsContent value="career">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />
                Career Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Target Job Titles</Label>
                <Input placeholder="e.g. Frontend Developer, React Developer" className="mt-2" />
                <p className="text-xs text-gray-500 mt-1">Separate multiple titles with commas</p>
              </div>

              <div>
                <Label>Preferred Locations</Label>
                <Input placeholder="e.g. San Francisco, Remote, New York" className="mt-2" />
              </div>

              <div>
                <Label>Remote Work Preference</Label>
                <Select defaultValue="hybrid">
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="remote">Fully Remote</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                    <SelectItem value="onsite">On-site</SelectItem>
                    <SelectItem value="any">Any</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Minimum Salary ($k)</Label>
                <Slider value={salaryMin} onValueChange={setSalaryMin} max={300} step={10} className="mt-4 mb-2" />
                <p className="text-sm text-gray-600">${salaryMin[0]}k+</p>
              </div>

              <div>
                <Label>Company Size Preference</Label>
                <Select defaultValue="any">
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="startup">Startup (1-50)</SelectItem>
                    <SelectItem value="small">Small (50-200)</SelectItem>
                    <SelectItem value="medium">Medium (200-1000)</SelectItem>
                    <SelectItem value="large">Large (1000+)</SelectItem>
                    <SelectItem value="any">Any Size</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Job Type</Label>
                <Select defaultValue="fulltime">
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fulltime">Full-time</SelectItem>
                    <SelectItem value="parttime">Part-time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="internship">Internship</SelectItem>
                    <SelectItem value="any">Any Type</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={handleSave}>Save Preferences</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Privacy Settings */}
        <TabsContent value="privacy">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Privacy & Data
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Profile Visibility</Label>
                <Select value={profileVisibility} onValueChange={setProfileVisibility}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public - Visible to employers</SelectItem>
                    <SelectItem value="private">Private - Only you can see</SelectItem>
                    <SelectItem value="connections">Connections only</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500 mt-1">
                  Control who can view your profile and progress
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p>Show Learning Progress</p>
                  <p className="text-sm text-gray-600">Display your course progress on profile</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p>Show Interview Scores</p>
                  <p className="text-sm text-gray-600">Display mock interview results</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p>Allow Recruiter Contact</p>
                  <p className="text-sm text-gray-600">Let recruiters message you</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="border-t pt-4">
                <h3 className="mb-4 text-red-600">Danger Zone</h3>
                <div className="space-y-3">
                  <div className="p-4 border border-red-200 rounded-lg">
                    <p className="mb-2">Export Your Data</p>
                    <p className="text-sm text-gray-600 mb-3">Download all your data in JSON format</p>
                    <Button variant="outline">Export Data</Button>
                  </div>
                  <div className="p-4 border border-red-200 rounded-lg">
                    <p className="mb-2">Delete Account</p>
                    <p className="text-sm text-gray-600 mb-3">Permanently delete your account and all data</p>
                    <Button variant="destructive">Delete Account</Button>
                  </div>
                </div>
              </div>

              <Button onClick={handleSave}>Save Privacy Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
