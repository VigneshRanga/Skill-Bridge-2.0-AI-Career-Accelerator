import { useState, useEffect } from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { 
  Heart, MapPin, DollarSign, Briefcase, 
  TrendingUp, Target, Search, AlertCircle 
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { Job } from '../../types/job';
import { toast } from 'sonner';

export default function JobMatches() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMatchScore, setSelectedMatchScore] = useState<string>('all');
  const [selectedJobType, setSelectedJobType] = useState<string>('all');

  useEffect(() => {
    loadJobMatches();
  }, []);

  useEffect(() => {
    filterJobs();
  }, [jobs, searchQuery, selectedMatchScore, selectedJobType]);

  const loadJobMatches = async () => {
    try {
      setIsLoading(true);
      // ONLY fetch recommended jobs - no fallback to all jobs
      const data = await jobService.getJobMatches(0, 50);
      setJobs(data);
    } catch (error: any) {
      console.error('Error loading job matches:', error);
      toast.error(error.message || 'Failed to load job matches');
    } finally {
      setIsLoading(false);
    }
  };

  const filterJobs = () => {
    let filtered = [...jobs];

    if (searchQuery) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (job.skills && job.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase())))
      );
    }

    if (selectedMatchScore !== 'all') {
      const minScore = parseInt(selectedMatchScore);
      filtered = filtered.filter(job => job.matchScore !== undefined && job.matchScore >= minScore);
    }

    if (selectedJobType !== 'all') {
      filtered = filtered.filter(job =>
        job.type?.toLowerCase() === selectedJobType.toLowerCase()
      );
    }

    setFilteredJobs(filtered);
  };

  const handleSaveJob = async (jobId: string, source: string) => {
    try {
      const jobSource = source.toLowerCase() === 'internal' ? 'internal' : 'external';
      await jobService.saveJob({ jobId, source: jobSource });
      toast.success('Job saved successfully!');
      loadJobMatches();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save job');
    }
  };

  const handleApplyToJob = async (jobId: string, source: string) => {
    try {
      const jobSource = source.toLowerCase() === 'internal' ? 'internal' : 'external';
      await jobService.applyToJob({ jobId, source: jobSource });
      toast.success('Application submitted successfully!');
      loadJobMatches();
    } catch (error: any) {
      toast.error(error.message || 'Failed to apply to job');
    }
  };

  const getMatchColor = (score: number): string => {
    if (score >= 80) return 'bg-green-100 text-green-700 border-green-300';
    if (score >= 60) return 'bg-blue-100 text-blue-700 border-blue-300';
    if (score >= 40) return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    return 'bg-orange-100 text-orange-700 border-orange-300';
  };

  const getRecommendationIcon = (score: number) => {
    if (score >= 80) return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (score >= 60) return <Target className="w-4 h-4 text-blue-600" />;
    return <AlertCircle className="w-4 h-4 text-orange-600" />;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
      
        <div>
          <h1 className="text-3xl mb-2">Job Matches</h1>
          <p className="text-gray-600">Personalized job recommendations based on your profile</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p>Loading your personalized job matches...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl mb-2">Job Matches</h1>
        <p className="text-gray-600">{jobs.length} personalized recommendations based on your skills and preferences</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search jobs, skills, or companies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <select
              value={selectedMatchScore}
              onChange={(e) => setSelectedMatchScore(e.target.value)}
              className="border rounded-md px-3 py-2 text-sm"
            >
              <option value="all">All Match Scores</option>
              <option value="80">80%+ (Excellent Match)</option>
              <option value="60">60%+ (Good Match)</option>
              <option value="40">40%+ (Fair Match)</option>
            </select>

            <select
              value={selectedJobType}
              onChange={(e) => setSelectedJobType(e.target.value)}
              className="border rounded-md px-3 py-2 text-sm"
            >
              <option value="all">All Job Types</option>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </div>

          {(searchQuery || selectedMatchScore !== 'all' || selectedJobType !== 'all') && (
            <div className="flex items-center gap-2 mt-4">
              <span className="text-sm text-gray-600">Active filters:</span>
              {searchQuery && (
                <Badge variant="outline" className="gap-1">
                  Search: {searchQuery}
                  <button onClick={() => setSearchQuery('')} className="ml-1">×</button>
                </Badge>
              )}
              {selectedMatchScore !== 'all' && (
                <Badge variant="outline" className="gap-1">
                  Match: {selectedMatchScore}%+
                  <button onClick={() => setSelectedMatchScore('all')} className="ml-1">×</button>
                </Badge>
              )}
              {selectedJobType !== 'all' && (
                <Badge variant="outline" className="gap-1">
                  Type: {selectedJobType}
                  <button onClick={() => setSelectedJobType('all')} className="ml-1">×</button>
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedMatchScore('all');
                  setSelectedJobType('all');
                }}
                className="text-xs"
              >
                Clear all
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results Info */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-600">
          Showing {filteredJobs.length} of {jobs.length} matches
        </p>
        {filteredJobs.length > 0 && (
          <div className="text-sm text-gray-600">
            Average match score: {Math.round(
              filteredJobs.reduce((acc, job) => acc + (job.matchScore || 0), 0) / filteredJobs.length
            )}%
          </div>
        )}
      </div>

      {/* Job List */}
      {filteredJobs.length > 0 ? (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <Card key={job.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{job.title}</h3>
                      {job.matchScore && (
                        <Badge className={getMatchColor(job.matchScore)}>
                          {job.matchScore}% Match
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
                      {job.posted && (
                        <span className="flex items-center gap-1">{job.posted}</span>
                      )}
                    </div>
                  </div>
                </div>

                {job.matchReason && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                    <div className="flex items-start gap-2">
                      {job.matchScore && getRecommendationIcon(job.matchScore)}
                      <p className="text-sm text-blue-800">{job.matchReason}</p>
                    </div>
                  </div>
                )}

                {job.matchingSkills && job.matchingSkills.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-gray-500 mb-2">✓ Your matching skills:</p>
                    <div className="flex flex-wrap gap-2">
                      {job.matchingSkills.map(skill => (
                        <Badge key={skill} variant="outline" className="bg-green-50 text-green-700 border-green-300">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {job.missingSkills && job.missingSkills.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-2">○ Skills to learn:</p>
                    <div className="flex flex-wrap gap-2">
                      {job.missingSkills.map(skill => (
                        <Badge key={skill} variant="outline" className="bg-orange-50 text-orange-700 border-orange-300">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {job.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{job.description}</p>
                )}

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

                {job.recommendation && (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-xs text-gray-600">
                      <strong>Recommendation:</strong> {job.recommendation}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No matches found</h3>
            <p className="text-gray-600 mb-4">
              {searchQuery || selectedMatchScore !== 'all' || selectedJobType !== 'all'
                ? 'Try adjusting your filters to see more results.'
                : 'Complete your profile to get personalized job recommendations.'}
            </p>
            {(searchQuery || selectedMatchScore !== 'all' || selectedJobType !== 'all') && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedMatchScore('all');
                  setSelectedJobType('all');
                }}
              >
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
