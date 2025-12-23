import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Edit, 
  Plus, 
  Trash2, 
  Upload,
  Briefcase,
  GraduationCap,
  Code,
  FolderGit2,
  Save,
  X,
  Download,
  FileText,
  Target,
  DollarSign,
  Building,
  Globe,
  GraduationCap as GraduationCapIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { profileService } from '../../services/profileService';
import { 
  StudentProfile, 
  BasicInfoRequest, 
  Education, 
  EducationRequest,
  WorkExperience,
  WorkExperienceRequest,
  Project,
  ProjectRequest
} from '../../types/profile';

interface ProfilePageProps {
  user: any;
}

export default function ProfilePage({ user }: ProfilePageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  
  // Form states
  const [basicInfo, setBasicInfo] = useState<BasicInfoRequest>({
    bio: '',
    phone: '',
    location: '',
    githubUrl: '',
    linkedinUrl: '',
    portfolioUrl: '',
    // ✅ NEW CAREER FIELDS
    targetRole: '',
    experienceLevel: undefined,
    careerGoals: '',
    salaryExpectations: undefined,
    workPreferences: undefined,
    preferredLocations: [],
    targetCompanies: [],
    preferredIndustries: []
  });

  const [educations, setEducations] = useState<Education[]>([]);
  const [experiences, setExperiences] = useState<WorkExperience[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<string[]>([]);

  // New entry states
  const [newEducation, setNewEducation] = useState<EducationRequest>({
    degree: '',
    university: '',
    fieldOfStudy: '',
    location: '',
    startDate: '',
    endDate: '',
    grade: '',
    description: '',
    currentlyStudying: false
  });

  const [newExperience, setNewExperience] = useState<WorkExperienceRequest>({
    company: '',
    role: '',
    location: '',
    employmentType: '',
    startDate: '',
    endDate: '',
    description: '',
    currentlyWorking: false,
    skillsUsed: []
  });

  const [newProject, setNewProject] = useState<ProjectRequest>({
    title: '',
    description: '',
    technologies: [],
    projectUrl: '',
    githubUrl: '',
    startDate: '',
    endDate: '',
    currentlyWorking: false
  });

  const [newSkill, setNewSkill] = useState('');
  
  // ✅ NEW STATE FOR ARRAY INPUTS
  const [newLocation, setNewLocation] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newIndustry, setNewIndustry] = useState('');

  // Load profile data
  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      setIsLoading(true);
      const profileData = await profileService.getProfile();
      
      if (!profileData) {
        console.log('No profile found - creating new profile...');
        setProfile(null);
        setBasicInfo({
          bio: '',
          phone: '',
          location: '',
          githubUrl: '',
          linkedinUrl: '',
          portfolioUrl: '',
          targetRole: '',
          experienceLevel: undefined,
          careerGoals: '',
          salaryExpectations: undefined,
          workPreferences: undefined,
          preferredLocations: [],
          targetCompanies: [],
          preferredIndustries: []
        });
        setEducations([]);
        setExperiences([]);
        setProjects([]);
        setSkills([]);
        return;
      }

      setProfile(profileData);
      setBasicInfo({
        bio: profileData.bio || '',
        phone: profileData.phone || '',
        location: profileData.location || '',
        githubUrl: profileData.githubUrl || '',
        linkedinUrl: profileData.linkedinUrl || '',
        portfolioUrl: profileData.portfolioUrl || '',
        // ✅ LOAD NEW CAREER FIELDS
        targetRole: profileData.targetRole || '',
        experienceLevel: profileData.experienceLevel,
        careerGoals: profileData.careerGoals || '',
        salaryExpectations: profileData.salaryExpectations,
        workPreferences: profileData.workPreferences,
        preferredLocations: profileData.preferredLocations || [],
        targetCompanies: profileData.targetCompanies || [],
        preferredIndustries: profileData.preferredIndustries || []
      });
      setEducations(profileData.education || []);
      setExperiences(profileData.workExperiences || []);
      setProjects(profileData.projects || []);
      setSkills(profileData.skills || []);
    } catch (error) {
      if (error instanceof Error && error.message.includes('Failed to fetch profile')) {
        console.log('Profile not found - this is normal for new users');
        setProfile(null);
        setBasicInfo({
          bio: '',
          phone: '',
          location: '',
          githubUrl: '',
          linkedinUrl: '',
          portfolioUrl: '',
          targetRole: '',
          experienceLevel: undefined,
          careerGoals: '',
          salaryExpectations: undefined,
          workPreferences: undefined,
          preferredLocations: [],
          targetCompanies: [],
          preferredIndustries: []
        });
        setEducations([]);
        setExperiences([]);
        setProjects([]);
        setSkills([]);
      } else {
        toast.error('Failed to load profile data');
        console.error('Error loading profile:', error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveBasicInfo = async () => {
    try {
      const updatedProfile = await profileService.updateBasicInfo(basicInfo);
      setProfile(updatedProfile);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  // ✅ NEW FUNCTIONS FOR ARRAY FIELDS
  const handleAddLocation = () => {
    if (newLocation.trim() && !basicInfo.preferredLocations?.includes(newLocation.trim())) {
      setBasicInfo({
        ...basicInfo,
        preferredLocations: [...(basicInfo.preferredLocations || []), newLocation.trim()]
      });
      setNewLocation('');
    }
  };

  const handleRemoveLocation = (location: string) => {
    setBasicInfo({
      ...basicInfo,
      preferredLocations: basicInfo.preferredLocations?.filter(loc => loc !== location) || []
    });
  };

  const handleAddCompany = () => {
    if (newCompany.trim() && !basicInfo.targetCompanies?.includes(newCompany.trim())) {
      setBasicInfo({
        ...basicInfo,
        targetCompanies: [...(basicInfo.targetCompanies || []), newCompany.trim()]
      });
      setNewCompany('');
    }
  };

  const handleRemoveCompany = (company: string) => {
    setBasicInfo({
      ...basicInfo,
      targetCompanies: basicInfo.targetCompanies?.filter(comp => comp !== company) || []
    });
  };

  const handleAddIndustry = () => {
    if (newIndustry.trim() && !basicInfo.preferredIndustries?.includes(newIndustry.trim())) {
      setBasicInfo({
        ...basicInfo,
        preferredIndustries: [...(basicInfo.preferredIndustries || []), newIndustry.trim()]
      });
      setNewIndustry('');
    }
  };

  const handleRemoveIndustry = (industry: string) => {
    setBasicInfo({
      ...basicInfo,
      preferredIndustries: basicInfo.preferredIndustries?.filter(ind => ind !== industry) || []
    });
  };

  // Education CRUD
  const handleAddEducation = async () => {
    try {
      const education = await profileService.addEducation(newEducation);
      setEducations([...educations, education]);
      setNewEducation({
        degree: '',
        university: '',
        fieldOfStudy: '',
        location: '',
        startDate: '',
        endDate: '',
        grade: '',
        description: '',
        currentlyStudying: false
      });
      toast.success('Education added successfully!');
    } catch (error) {
      toast.error('Failed to add education');
    }
  };

  const handleDeleteEducation = async (id: number) => {
    try {
      await profileService.deleteEducation(id);
      setEducations(educations.filter(edu => edu.id !== id));
      toast.success('Education deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete education');
    }
  };

  // Work Experience CRUD
  const handleAddExperience = async () => {
    try {
      const experience = await profileService.addWorkExperience(newExperience);
      setExperiences([...experiences, experience]);
      setNewExperience({
        company: '',
        role: '',
        location: '',
        employmentType: '',
        startDate: '',
        endDate: '',
        description: '',
        currentlyWorking: false,
        skillsUsed: []
      });
      toast.success('Work experience added successfully!');
    } catch (error) {
      toast.error('Failed to add work experience');
    }
  };

  const handleDeleteExperience = async (id: number) => {
    try {
      await profileService.deleteWorkExperience(id);
      setExperiences(experiences.filter(exp => exp.id !== id));
      toast.success('Work experience deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete work experience');
    }
  };

  // Projects CRUD
  const handleAddProject = async () => {
    try {
      const project = await profileService.addProject(newProject);
      setProjects([...projects, project]);
      setNewProject({
        title: '',
        description: '',
        technologies: [],
        projectUrl: '',
        githubUrl: '',
        startDate: '',
        endDate: '',
        currentlyWorking: false
      });
      toast.success('Project added successfully!');
    } catch (error) {
      toast.error('Failed to add project');
    }
  };

  const handleDeleteProject = async (id: number) => {
    try {
      await profileService.deleteProject(id);
      setProjects(projects.filter(proj => proj.id !== id));
      toast.success('Project deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete project');
    }
  };

  // Skills Management
  const handleAddSkill = async () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      try {
        const updatedSkills = await profileService.addSkills([newSkill.trim()]);
        setSkills(updatedSkills);
        setNewSkill('');
        toast.success('Skill added successfully!');
      } catch (error) {
        toast.error('Failed to add skill');
      }
    }
  };

  const handleRemoveSkill = async (skill: string) => {
    try {
      const updatedSkills = await profileService.removeSkills([skill]);
      setSkills(updatedSkills);
      toast.success('Skill removed successfully!');
    } catch (error) {
      toast.error('Failed to remove skill');
    }
  };

  // Resume Upload
  const handleResumeUpload = async (file: File) => {
    try {
      setIsUploadingResume(true);
      
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size too large. Maximum size is 10MB.');
        return;
      }

      const allowedTypes = ['.pdf', '.doc', '.docx', '.txt'];
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      if (!allowedTypes.includes(fileExtension)) {
        toast.error('Please upload a PDF, DOC, DOCX, or TXT file.');
        return;
      }

      const extractedText = await profileService.uploadResume(file);
      toast.success('Resume uploaded successfully!');
      
      await loadProfileData();
      
      if (extractedText) {
        toast.info(`Resume text extracted: ${extractedText.length} characters`, {
          duration: 5000,
        });
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload resume');
    } finally {
      setIsUploadingResume(false);
    }
  };

  // Get resume text separately
  const handleGetResumeText = async () => {
    try {
      const resumeText = await profileService.getResumeText();
      navigator.clipboard.writeText(resumeText);
      toast.success('Resume text copied to clipboard!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch resume text');
    }
  };

  // Calculate profile completeness - UPDATED TO USE REAL DATA
  const calculateCompleteness = (): number => {
    if (!profile) return 0;
    
    // ✅ Use real profileCompleteness from backend if available
    if (profile.profileCompleteness !== undefined) {
      return profile.profileCompleteness;
    }
    
    // Fallback to frontend calculation
    let score = 0;
    const totalPoints = 8;
    
    if (profile.bio) score++;
    if (profile.phone) score++;
    if (profile.location) score++;
    if (profile.education && profile.education.length > 0) score++;
    if (profile.workExperiences && profile.workExperiences.length > 0) score++;
    if (profile.projects && profile.projects.length > 0) score++;
    if (profile.skills && profile.skills.length > 0) score++;
    if (profile.resumeFilePath) score++;
    
    return Math.round((score / totalPoints) * 100);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl mb-2">My Profile</h1>
          <p className="text-gray-600">Manage your personal information and career details</p>
        </div>
        <Button onClick={() => setIsEditing(!isEditing)}>
          <Edit className="w-4 h-4 mr-2" />
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </Button>
      </div>

      {/* Profile Completeness */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <div className="flex justify-between items-center mb-2">
            <span>Profile Completeness</span>
            <span className="text-lg">{Math.round(calculateCompleteness())}%</span>
          </div>
          <Progress value={calculateCompleteness()} className="mb-2" />
          <p className="text-sm text-gray-600">
            {calculateCompleteness() < 100 
              ? 'Complete your profile to increase your career readiness score' 
              : 'Your profile is complete! Great job!'}
          </p>
          {/* ✅ SHOW SKILL GAP READINESS */}
          {profile?.readyForSkillGapAnalysis && (
            <div className="mt-3 p-2 bg-green-100 border border-green-300 rounded-lg">
              <p className="text-sm text-green-700 flex items-center gap-2">
                <Target className="w-4 h-4" />
                <strong>Ready for Skill Gap Analysis!</strong> You have all required information.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="personal" className="space-y-4">
        <TabsList>
          <TabsTrigger value="personal">Personal Info</TabsTrigger>
          <TabsTrigger value="career">Career Preferences</TabsTrigger> {/* ✅ NEW TAB */}
          <TabsTrigger value="education">Education</TabsTrigger>
          <TabsTrigger value="experience">Work Experience</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="resume">Resume</TabsTrigger>
        </TabsList>

        {/* Personal Info Tab - UPDATED WITH CAREER FIELDS */}
        <TabsContent value="personal">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center text-white text-3xl">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <p className="text-lg font-semibold">{user?.name}</p>
                  <p className="text-gray-600">{user?.email}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={basicInfo.phone}
                    onChange={(e) => setBasicInfo({ ...basicInfo, phone: e.target.value })}
                    disabled={!isEditing}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={basicInfo.location}
                    onChange={(e) => setBasicInfo({ ...basicInfo, location: e.target.value })}
                    disabled={!isEditing}
                    placeholder="City, State"
                  />
                </div>
                <div>
                  <Label htmlFor="github">GitHub URL</Label>
                  <Input
                    id="github"
                    value={basicInfo.githubUrl}
                    onChange={(e) => setBasicInfo({ ...basicInfo, githubUrl: e.target.value })}
                    disabled={!isEditing}
                    placeholder="https://github.com/username"
                  />
                </div>
                <div>
                  <Label htmlFor="linkedin">LinkedIn URL</Label>
                  <Input
                    id="linkedin"
                    value={basicInfo.linkedinUrl}
                    onChange={(e) => setBasicInfo({ ...basicInfo, linkedinUrl: e.target.value })}
                    disabled={!isEditing}
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="portfolio">Portfolio URL</Label>
                  <Input
                    id="portfolio"
                    value={basicInfo.portfolioUrl}
                    onChange={(e) => setBasicInfo({ ...basicInfo, portfolioUrl: e.target.value })}
                    disabled={!isEditing}
                    placeholder="https://yourportfolio.com"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  rows={4}
                  value={basicInfo.bio}
                  onChange={(e) => setBasicInfo({ ...basicInfo, bio: e.target.value })}
                  disabled={!isEditing}
                  placeholder="Tell us about yourself, your career goals, and what you're passionate about..."
                />
              </div>

              {isEditing && (
                <Button onClick={handleSaveBasicInfo}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ✅ NEW CAREER PREFERENCES TAB */}
        <TabsContent value="career">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Career Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Target Role */}
                <div className="md:col-span-2">
                  <Label htmlFor="targetRole">Target Role *</Label>
                  <Input
                    id="targetRole"
                    value={basicInfo.targetRole || ''}
                    onChange={(e) => setBasicInfo({ ...basicInfo, targetRole: e.target.value })}
                    disabled={!isEditing}
                    placeholder="e.g. Frontend Developer, Data Scientist, Product Manager"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Required for skill gap analysis and personalized job matching
                  </p>
                </div>

                {/* Experience Level */}
                <div>
                  <Label htmlFor="experienceLevel">Experience Level</Label>
                  <Select 
                    value={basicInfo.experienceLevel || ''} 
                    onValueChange={(value: 'entry' | 'mid' | 'senior') => 
                      setBasicInfo({ ...basicInfo, experienceLevel: value })
                    }
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select experience level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="entry">Entry Level (0-2 years)</SelectItem>
                      <SelectItem value="mid">Mid Level (3-5 years)</SelectItem>
                      <SelectItem value="senior">Senior Level (5+ years)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Work Preferences */}
                <div>
                  <Label htmlFor="workPreferences">Work Preference</Label>
                  <Select 
                    value={basicInfo.workPreferences || ''} 
                    onValueChange={(value: 'remote' | 'hybrid' | 'onsite' | 'flexible') => 
                      setBasicInfo({ ...basicInfo, workPreferences: value })
                    }
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select work preference" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="remote">Remote</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                      <SelectItem value="onsite">On-site</SelectItem>
                      <SelectItem value="flexible">Flexible</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Salary Expectations */}
                <div>
                  <Label htmlFor="salaryExpectations">
                    <DollarSign className="w-4 h-4 inline mr-1" />
                    Minimum Salary Expectation ($)
                  </Label>
                  <Input
                    id="salaryExpectations"
                    type="number"
                    value={basicInfo.salaryExpectations || ''}
                    onChange={(e) => setBasicInfo({ ...basicInfo, salaryExpectations: parseInt(e.target.value) || undefined })}
                    disabled={!isEditing}
                    placeholder="e.g. 80000"
                  />
                </div>

                {/* Career Goals */}
                <div className="md:col-span-2">
                  <Label htmlFor="careerGoals">Career Goals & Objectives</Label>
                  <Textarea
                    id="careerGoals"
                    rows={3}
                    value={basicInfo.careerGoals || ''}
                    onChange={(e) => setBasicInfo({ ...basicInfo, careerGoals: e.target.value })}
                    disabled={!isEditing}
                    placeholder="Describe your career aspirations, goals, and what you want to achieve in the next 1-3 years..."
                  />
                </div>
              </div>

              {/* Preferred Locations */}
              <div>
                <Label>
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Preferred Locations
                </Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Add a location (e.g., San Francisco, Remote, New York)"
                    disabled={!isEditing}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddLocation();
                      }
                    }}
                  />
                  <Button onClick={handleAddLocation} disabled={!isEditing || !newLocation.trim()}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {basicInfo.preferredLocations?.map((location, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1 px-3 py-1">
                      {location}
                      {isEditing && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-4 w-4 p-0 hover:bg-transparent"
                          onClick={() => handleRemoveLocation(location)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      )}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Target Companies */}
              <div>
                <Label>
                  <Building className="w-4 h-4 inline mr-1" />
                  Target Companies
                </Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="Add a company you'd like to work for"
                    disabled={!isEditing}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCompany();
                      }
                    }}
                  />
                  <Button onClick={handleAddCompany} disabled={!isEditing || !newCompany.trim()}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {basicInfo.targetCompanies?.map((company, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1 px-3 py-1">
                      {company}
                      {isEditing && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-4 w-4 p-0 hover:bg-transparent"
                          onClick={() => handleRemoveCompany(company)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      )}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Preferred Industries */}
              <div>
                <Label>
                  <Globe className="w-4 h-4 inline mr-1" />
                  Preferred Industries
                </Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    value={newIndustry}
                    onChange={(e) => setNewIndustry(e.target.value)}
                    placeholder="Add an industry (e.g., Tech, Healthcare, Finance)"
                    disabled={!isEditing}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddIndustry();
                      }
                    }}
                  />
                  <Button onClick={handleAddIndustry} disabled={!isEditing || !newIndustry.trim()}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {basicInfo.preferredIndustries?.map((industry, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1 px-3 py-1">
                      {industry}
                      {isEditing && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-4 w-4 p-0 hover:bg-transparent"
                          onClick={() => handleRemoveIndustry(industry)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      )}
                    </Badge>
                  ))}
                </div>
              </div>

              {isEditing && (
                <Button onClick={handleSaveBasicInfo}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Career Preferences
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Education Tab */}
        <TabsContent value="education">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  Education
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Add Education Form */}
              <div className="border rounded-lg p-4 bg-gray-50">
                <h3 className="text-lg mb-4">Add Education</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Degree</Label>
                    <Input
                      value={newEducation.degree}
                      onChange={(e) => setNewEducation({ ...newEducation, degree: e.target.value })}
                      placeholder="Bachelor of Science in Computer Science"
                    />
                  </div>
                  <div>
                    <Label>University</Label>
                    <Input
                      value={newEducation.university}
                      onChange={(e) => setNewEducation({ ...newEducation, university: e.target.value })}
                      placeholder="University Name"
                    />
                  </div>
                  <div>
                    <Label>Field of Study</Label>
                    <Input
                      value={newEducation.fieldOfStudy}
                      onChange={(e) => setNewEducation({ ...newEducation, fieldOfStudy: e.target.value })}
                      placeholder="Computer Science"
                    />
                  </div>
                  <div>
                    <Label>Location</Label>
                    <Input
                      value={newEducation.location}
                      onChange={(e) => setNewEducation({ ...newEducation, location: e.target.value })}
                      placeholder="City, State"
                    />
                  </div>
                  <div>
                    <Label>Start Date</Label>
                    <Input
                      type="date"
                      value={newEducation.startDate}
                      onChange={(e) => setNewEducation({ ...newEducation, startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>End Date</Label>
                    <Input
                      type="date"
                      value={newEducation.endDate}
                      onChange={(e) => setNewEducation({ ...newEducation, endDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Grade</Label>
                    <Input
                      value={newEducation.grade}
                      onChange={(e) => setNewEducation({ ...newEducation, grade: e.target.value })}
                      placeholder="3.8/4.0"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="currentlyStudying"
                      checked={newEducation.currentlyStudying}
                      onChange={(e) => setNewEducation({ ...newEducation, currentlyStudying: e.target.checked })}
                    />
                    <Label htmlFor="currentlyStudying">Currently Studying</Label>
                  </div>
                  <div className="md:col-span-2">
                    <Label>Description</Label>
                    <Textarea
                      value={newEducation.description}
                      onChange={(e) => setNewEducation({ ...newEducation, description: e.target.value })}
                      placeholder="Additional details about your education..."
                    />
                  </div>
                </div>
                <Button onClick={handleAddEducation} className="mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Education
                </Button>
              </div>

              {/* Education List */}
              <div className="space-y-4">
                <h3 className="text-lg">Your Education</h3>
                {educations.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No education added yet</p>
                ) : (
                  educations.map((education) => (
                    <div key={education.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="text-lg font-semibold">{education.degree}</h4>
                          <p className="text-gray-600">{education.university}</p>
                          <p className="text-sm text-gray-500">
                            {education.startDate} - {education.currentlyStudying ? 'Present' : education.endDate}
                          </p>
                          {education.grade && (
                            <p className="text-sm text-gray-500">Grade: {education.grade}</p>
                          )}
                          {education.description && (
                            <p className="text-sm mt-2">{education.description}</p>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteEducation(education.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Work Experience Tab */}
        <TabsContent value="experience">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  Work Experience
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Add Experience Form */}
              <div className="border rounded-lg p-4 bg-gray-50">
                <h3 className="text-lg mb-4">Add Work Experience</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Company</Label>
                    <Input
                      value={newExperience.company}
                      onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })}
                      placeholder="Company Name"
                    />
                  </div>
                  <div>
                    <Label>Role</Label>
                    <Input
                      value={newExperience.role}
                      onChange={(e) => setNewExperience({ ...newExperience, role: e.target.value })}
                      placeholder="Job Title"
                    />
                  </div>
                  <div>
                    <Label>Location</Label>
                    <Input
                      value={newExperience.location}
                      onChange={(e) => setNewExperience({ ...newExperience, location: e.target.value })}
                      placeholder="City, State or Remote"
                    />
                  </div>
                  <div>
                    <Label>Employment Type</Label>
                    <Input
                      value={newExperience.employmentType}
                      onChange={(e) => setNewExperience({ ...newExperience, employmentType: e.target.value })}
                      placeholder="Full-time, Part-time, Contract"
                    />
                  </div>
                  <div>
                    <Label>Start Date</Label>
                    <Input
                      type="date"
                      value={newExperience.startDate}
                      onChange={(e) => setNewExperience({ ...newExperience, startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>End Date</Label>
                    <Input
                      type="date"
                      value={newExperience.endDate}
                      onChange={(e) => setNewExperience({ ...newExperience, endDate: e.target.value })}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="currentlyWorking"
                      checked={newExperience.currentlyWorking}
                      onChange={(e) => setNewExperience({ ...newExperience, currentlyWorking: e.target.checked })}
                    />
                    <Label htmlFor="currentlyWorking">Currently Working</Label>
                  </div>
                  <div className="md:col-span-2">
                    <Label>Description</Label>
                    <Textarea
                      value={newExperience.description}
                      onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
                      placeholder="Describe your responsibilities and achievements..."
                    />
                  </div>
                </div>
                <Button onClick={handleAddExperience} className="mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Experience
                </Button>
              </div>

              {/* Experience List */}
              <div className="space-y-4">
                <h3 className="text-lg">Your Work Experience</h3>
                {experiences.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No work experience added yet</p>
                ) : (
                  experiences.map((experience) => (
                    <div key={experience.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="text-lg font-semibold">{experience.role}</h4>
                          <p className="text-gray-600">{experience.company}</p>
                          <p className="text-sm text-gray-500">
                            {experience.startDate} - {experience.currentlyWorking ? 'Present' : experience.endDate}
                          </p>
                          {experience.employmentType && (
                            <p className="text-sm text-gray-500">{experience.employmentType}</p>
                          )}
                          {experience.description && (
                            <p className="text-sm mt-2">{experience.description}</p>
                          )}
                          {experience.skillsUsed && experience.skillsUsed.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {experience.skillsUsed.map((skill, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteExperience(experience.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Skills Tab */}
        <TabsContent value="skills">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Code className="w-5 h-5" />
                  Skills
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Add Skill */}
              <div className="flex gap-2">
                <Input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add a skill (e.g., JavaScript, React, Python)"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') handleAddSkill();
                  }}
                />
                <Button onClick={handleAddSkill}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {/* Skills List */}
              <div>
                <h3 className="text-lg mb-3">Your Skills</h3>
                {skills.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No skills added yet</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill, index) => (
                      <Badge 
                        key={index} 
                        variant="secondary" 
                        className="flex items-center gap-1 px-3 py-1"
                      >
                        {skill}
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-4 w-4 p-0 hover:bg-transparent"
                          onClick={() => handleRemoveSkill(skill)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Projects Tab */}
        <TabsContent value="projects">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <FolderGit2 className="w-5 h-5" />
                  Projects
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Add Project Form */}
              <div className="border rounded-lg p-4 bg-gray-50">
                <h3 className="text-lg mb-4">Add Project</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Project Title</Label>
                    <Input
                      value={newProject.title}
                      onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                      placeholder="Project Name"
                    />
                  </div>
                  <div>
                    <Label>Technologies</Label>
                    <Input
                      value={newProject.technologies?.join(', ') || ''}
                      onChange={(e) => setNewProject({ 
                        ...newProject, 
                        technologies: e.target.value.split(',').map(t => t.trim()).filter(t => t) 
                      })}
                      placeholder="React, Node.js, MongoDB (comma separated)"
                    />
                  </div>
                  <div>
                    <Label>Project URL</Label>
                    <Input
                      value={newProject.projectUrl}
                      onChange={(e) => setNewProject({ ...newProject, projectUrl: e.target.value })}
                      placeholder="https://yourproject.com"
                    />
                  </div>
                  <div>
                    <Label>GitHub URL</Label>
                    <Input
                      value={newProject.githubUrl}
                      onChange={(e) => setNewProject({ ...newProject, githubUrl: e.target.value })}
                      placeholder="https://github.com/username/project"
                    />
                  </div>
                  <div>
                    <Label>Start Date</Label>
                    <Input
                      type="date"
                      value={newProject.startDate}
                      onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>End Date</Label>
                    <Input
                      type="date"
                      value={newProject.endDate}
                      onChange={(e) => setNewProject({ ...newProject, endDate: e.target.value })}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="currentlyWorkingOnProject"
                      checked={newProject.currentlyWorking}
                      onChange={(e) => setNewProject({ ...newProject, currentlyWorking: e.target.checked })}
                    />
                    <Label htmlFor="currentlyWorkingOnProject">Currently Working On</Label>
                  </div>
                  <div className="md:col-span-2">
                    <Label>Description</Label>
                    <Textarea
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                      placeholder="Describe your project, what it does, and your role..."
                    />
                  </div>
                </div>
                <Button onClick={handleAddProject} className="mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Project
                </Button>
              </div>

              {/* Projects List */}
              <div className="space-y-4">
                <h3 className="text-lg">Your Projects</h3>
                {projects.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No projects added yet</p>
                ) : (
                  projects.map((project) => (
                    <div key={project.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold">{project.title}</h4>
                          {project.description && (
                            <p className="text-sm text-gray-600 mb-2">{project.description}</p>
                          )}
                          <div className="flex flex-wrap gap-2 mb-2">
                            {project.technologies?.map((tech, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {tech}
                              </Badge>
                            ))}
                          </div>
                          <div className="flex gap-4 text-sm text-gray-500">
                            <span>{project.startDate} - {project.currentlyWorking ? 'Present' : project.endDate}</span>
                          </div>
                          <div className="flex gap-2 mt-2">
                            {project.githubUrl && (
                              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                                <Button size="sm" variant="outline">GitHub</Button>
                              </a>
                            )}
                            {project.projectUrl && (
                              <a href={project.projectUrl} target="_blank" rel="noopener noreferrer">
                                <Button size="sm" variant="outline">Live Demo</Button>
                              </a>
                            )}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteProject(project.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Resume Tab */}
        <TabsContent value="resume">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Resume
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Resume Upload */}
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="mb-2 text-lg font-semibold">Upload Your Resume</p>
                <p className="text-sm text-gray-500 mb-4">
                  Supported formats: PDF, DOC, DOCX, TXT (max 10MB)
                </p>
                <input
                  type="file"
                  id="resume-upload"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleResumeUpload(file);
                      // Reset the input
                      e.target.value = '';
                    }
                  }}
                  className="hidden"
                  disabled={isUploadingResume}
                />
                <Button 
                  asChild
                  disabled={isUploadingResume}
                >
                  <label htmlFor="resume-upload" className="cursor-pointer">
                    {isUploadingResume ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Choose File
                      </>
                    )}
                  </label>
                </Button>
              </div>
              
              {/* Current Resume Info */}
              {profile?.resumeFilePath && (
                <div className="border rounded-lg p-6 bg-green-50 border-green-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-semibold text-lg">Resume Uploaded Successfully</p>
                        <p className="text-sm text-gray-600">
                          File: {profile.resumeFilePath.split('/').pop()}
                        </p>
                        {profile.resumeRawText && (
                          <p className="text-xs text-gray-500 mt-1">
                            Text extracted: {profile.resumeRawText.length} characters
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={handleGetResumeText}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Copy Text
                      </Button>
                    </div>
                  </div>
                  
                  {/* Show preview of extracted text */}
                  {profile.resumeRawText && (
                    <div className="mt-4">
                      <Label className="text-sm font-medium mb-2 block">
                        Extracted Text Preview:
                      </Label>
                      <div className="p-3 bg-white border rounded-lg max-h-32 overflow-y-auto">
                        <p className="text-xs text-gray-600 font-mono whitespace-pre-wrap">
                          {profile.resumeRawText.substring(0, 300)}...
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {!profile?.resumeFilePath && (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>No resume uploaded yet</p>
                  <p className="text-sm">Upload your resume to enable text extraction and analysis</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}