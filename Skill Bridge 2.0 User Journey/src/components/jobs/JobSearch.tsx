import { useState, useEffect } from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { 
  Heart, MapPin, DollarSign, Briefcase, 
  Search, Filter, X, TrendingUp 
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { Job, JobSearchParams } from '../../types/job';
import { toast } from 'sonner';

export default function JobSearch() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchParams, setSearchParams] = useState<JobSearchParams>({
    query: '',
    location: '',
    jobType: '',
    experienceLevel: '',
    minSalary: undefined,
    maxSalary: undefined,
    page: 0,
    size: 20,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    handleSearch();
  }, []);

  const handleSearch = async () => {
    try {
      setIsLoading(true);
      const params = {
        ...searchParams,
        skills: selectedSkills.length > 0 ? selectedSkills : undefined,
      };
      const data = await jobService.searchJobs(params);
      setJobs(data);
    } catch (error: any) {
      console.error('Error searching jobs:', error);
      toast.error(error.message || 'Failed to search jobs');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveJob = async (jobId: string, source: string) => {
    try {
      const jobSource = source.toLowerCase() === 'internal' ? 'internal' : 'external';
      await jobService.saveJob({ jobId, source: jobSource });
      toast.success('Job saved successfully!');
      handleSearch(); // Refresh to update UI
    } catch (error: any) {
      toast.error(error.message || 'Failed to save job');
    }
  };

  const handleApplyToJob = async (jobId: string, source: string) => {
    try {
      const jobSource = source.toLowerCase() === 'internal' ? 'internal' : 'external';
      await jobService.applyToJob({ jobId, source: jobSource });
      toast.success('Application submitted successfully!');
      handleSearch(); // Refresh to update UI
    } catch (error: any) {
      toast.error(error.message || 'Failed to apply to job');
    }
  };

  const handleAddSkill = () => {
    if (skillInput.trim() && !selectedSkills.includes(skillInput.trim())) {
      setSelectedSkills([...selectedSkills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSelectedSkills(selectedSkills.filter(s => s !== skill));
  };

  const clearFilters = () => {
    setSearchParams({
      query: '',
      location: '',
      jobType: '',
      experienceLevel: '',
      minSalary: undefined,
      maxSalary: undefined,
      page: 0,
      size: 20,
    });
    setSelectedSkills([]);
    setShowFilters(false);
  };

  const hasActiveFilters = 
    searchParams.query ||
    searchParams.location ||
    searchParams.jobType ||
    searchParams.experienceLevel ||
    searchParams.minSalary ||
    searchParams.maxSalary ||
    selectedSkills.length > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl mb-2">Job Search</h1>
        <p className="text-gray-600">Find your next opportunity</p>
      </div>

      {/* Search Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {/* Main Search */}
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="Search by job title, company, or keywords..."
                  value={searchParams.query}
                  onChange={(e) => setSearchParams({ ...searchParams, query: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10 h-12"
                />
              </div>
              <div className="relative w-64">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="Location"
                  value={searchParams.location}
                  onChange={(e) => setSearchParams({ ...searchParams, location: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10 h-12"
                />
              </div>
              <Button onClick={handleSearch} size="lg" disabled={isLoading}>
                {isLoading ? 'Searching...' : 'Search'}
              </Button>
              <Button 
                onClick={() => setShowFilters(!showFilters)} 
                variant="outline" 
                size="lg"
              >
                <Filter className="w-5 h-5" />
              </Button>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="border-t pt-4 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Job Type */}
                  <div>
                    <label className="text-sm text-gray-600 mb-2 block">Job Type</label>
                    <select
                      value={searchParams.jobType}
                      onChange={(e) => setSearchParams({ ...searchParams, jobType: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                    >
                      <option value="">All Types</option>
                      <option value="FULL_TIME">Full-time</option>
                      <option value="PART_TIME">Part-time</option>
                      <option value="CONTRACT">Contract</option>
                      <option value="INTERNSHIP">Internship</option>
                    </select>
                  </div>

                  {/* Experience Level */}
                  <div>
                    <label className="text-sm text-gray-600 mb-2 block">Experience Level</label>
                    <select
                      value={searchParams.experienceLevel}
                      onChange={(e) => setSearchParams({ ...searchParams, experienceLevel: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                    >
                      <option value="">All Levels</option>
                      <option value="ENTRY">Entry Level</option>
                      <option value="MID">Mid Level</option>
                      <option value="SENIOR">Senior Level</option>
                      <option value="LEAD">Lead</option>
                    </select>
                  </div>

                  {/* Min Salary */}
                  <div>
                    <label className="text-sm text-gray-600 mb-2 block">Min Salary (₹)</label>
                    <Input
                      type="number"
                      placeholder="e.g., 300000"
                      value={searchParams.minSalary || ''}
                      onChange={(e) => setSearchParams({ 
                        ...searchParams, 
                        minSalary: e.target.value ? parseInt(e.target.value) : undefined 
                      })}
                    />
                  </div>

                  {/* Max Salary */}
                  <div>
                    <label className="text-sm text-gray-600 mb-2 block">Max Salary (₹)</label>
                    <Input
                      type="number"
                      placeholder="e.g., 1500000"
                      value={searchParams.maxSalary || ''}
                      onChange={(e) => setSearchParams({ 
                        ...searchParams, 
                        maxSalary: e.target.value ? parseInt(e.target.value) : undefined 
                      })}
                    />
                  </div>
                </div>

                {/* Skills */}
                <div>
                  <label className="text-sm text-gray-600 mb-2 block">Skills</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add skill (e.g., React, Java, Python)"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                    />
                    <Button onClick={handleAddSkill} variant="outline">
                      Add
                    </Button>
                  </div>
                  {selectedSkills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedSkills.map((skill) => (
                        <Badge key={skill} variant="outline" className="gap-1">
                          {skill}
                          <button onClick={() => handleRemoveSkill(skill)} className="ml-1">
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Filter Actions */}
                <div className="flex gap-2">
                  <Button onClick={handleSearch} size="sm">
                    Apply Filters
                  </Button>
                  {hasActiveFilters && (
                    <Button onClick={clearFilters} variant="outline" size="sm">
                      Clear All Filters
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Active Filters Display */}
            {hasActiveFilters && !showFilters && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-gray-600">Active filters:</span>
                {searchParams.query && (
                  <Badge variant="outline">Query: {searchParams.query}</Badge>
                )}
                {searchParams.location && (
                  <Badge variant="outline">Location: {searchParams.location}</Badge>
                )}
                {searchParams.jobType && (
                  <Badge variant="outline">Type: {searchParams.jobType}</Badge>
                )}
                {searchParams.experienceLevel && (
                  <Badge variant="outline">Level: {searchParams.experienceLevel}</Badge>
                )}
                {searchParams.minSalary && (
                  <Badge variant="outline">Min: ₹{searchParams.minSalary}</Badge>
                )}
                {searchParams.maxSalary && (
                  <Badge variant="outline">Max: ₹{searchParams.maxSalary}</Badge>
                )}
                {selectedSkills.map(skill => (
                  <Badge key={skill} variant="outline">Skill: {skill}</Badge>
                ))}
                <Button onClick={clearFilters} variant="ghost" size="sm" className="text-xs">
                  Clear all
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-600">
          {isLoading ? 'Searching...' : `${jobs.length} jobs found`}
        </p>
        {jobs.length > 0 && (
          <div className="text-sm text-gray-600">
            {jobs.filter(j => j.matchScore && j.matchScore >= 70).length} highly matched
          </div>
        )}
      </div>

      {/* Job Results */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p>Searching for jobs...</p>
          </div>
        </div>
      ) : jobs.length > 0 ? (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Card key={job.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{job.title}</h3>
                      {job.matchScore && job.matchScore >= 60 && (
                        <Badge className={
                          job.matchScore >= 80 
                            ? 'bg-green-100 text-green-700 border-green-300'
                            : job.matchScore >= 70
                            ? 'bg-blue-100 text-blue-700 border-blue-300'
                            : 'bg-yellow-100 text-yellow-700 border-yellow-300'
                        }>
                          {job.matchScore}% Match
                        </Badge>
                      )}
                      {job.isApplied && (
                        <Badge className="bg-green-100 text-green-700 border-green-300">
                          ✓ Applied
                        </Badge>
                      )}
                      {job.isSaved && (
                        <Badge className="bg-red-100 text-red-700 border-red-300">
                          ❤ Saved
                        </Badge>
                      )}
                    </div>
                    <p className="text-gray-700 mb-2">{job.company}</p>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        {job.salary}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        {job.type}
                      </span>
                      {job.experienceLevel && (
                        <span className="flex items-center gap-1">
                          <TrendingUp className="w-4 h-4" />
                          {job.experienceLevel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Match Info */}
                {job.matchReason && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                    <p className="text-sm text-blue-800">{job.matchReason}</p>
                  </div>
                )}

                {/* Skills */}
                {job.skills && job.skills.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-2">Required Skills:</p>
                    <div className="flex flex-wrap gap-2">
                      {job.skills.map((skill) => (
                        <Badge 
                          key={skill} 
                          variant="outline" 
                          className={
                            job.matchingSkills?.includes(skill)
                              ? 'bg-green-50 text-green-700 border-green-300'
                              : ''
                          }
                        >
                          {job.matchingSkills?.includes(skill) && '✓ '}
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Description */}
                {job.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {job.description}
                  </p>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleApplyToJob(job.id, job.source || 'internal')}
                    disabled={job.isApplied}
                  >
                    {job.isApplied ? '✓ Applied' : 'Apply Now'}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleSaveJob(job.id, job.source || 'internal')}
                    disabled={job.isSaved}
                  >
                    <Heart className={`w-4 h-4 ${job.isSaved ? 'fill-current text-red-500' : ''}`} />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No jobs found</h3>
            <p className="text-gray-600 mb-4">
              {hasActiveFilters
                ? 'Try adjusting your search filters to see more results.'
                : 'Start searching to find job opportunities that match your skills.'}
            </p>
            {hasActiveFilters && (
              <Button onClick={clearFilters} variant="outline">
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
