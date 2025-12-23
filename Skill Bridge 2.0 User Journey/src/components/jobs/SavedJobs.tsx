import { useState, useEffect } from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { 
  Heart, MapPin, DollarSign, Briefcase, 
  Search, Trash2, ExternalLink 
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { Job } from '../../types/job';
import { toast } from 'sonner';


export default function SavedJobs() {
  const [savedJobs, setSavedJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadSavedJobs();
  }, []);

  useEffect(() => {
    filterJobs();
  }, [savedJobs, searchQuery]);

  const loadSavedJobs = async () => {
    try {
      setIsLoading(true);
      const data = await jobService.getSavedJobs(0, 50);
      setSavedJobs(data);
    } catch (error: any) {
      console.error('Error loading saved jobs:', error);
      toast.error(error.message || 'Failed to load saved jobs');
    } finally {
      setIsLoading(false);
    }
  };

  const filterJobs = () => {
    if (!searchQuery) {
      setFilteredJobs(savedJobs);
      return;
    }

    const filtered = savedJobs.filter(job =>
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredJobs(filtered);
  };

  const handleUnsaveJob = async (jobId: string, source: string) => {
    try {
      const jobSource = source.toLowerCase() === 'internal' ? 'internal' : 'external';
      await jobService.unsaveJob(jobId, jobSource);
      toast.success('Job removed from saved list');
      loadSavedJobs();
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove job');
    }
  };

  const handleApplyToJob = async (jobId: string, source: string) => {
    try {
      const jobSource = source.toLowerCase() === 'internal' ? 'internal' : 'external';
      await jobService.applyToJob({ jobId, source: jobSource });
      toast.success('Application submitted successfully!');
      loadSavedJobs();
    } catch (error: any) {
      toast.error(error.message || 'Failed to apply to job');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Saved Jobs</h1>
          <p className="text-gray-600">Your bookmarked opportunities</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p>Loading your saved jobs...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl mb-2">Saved Jobs</h1>
          <p className="text-gray-600">
            {savedJobs.length} {savedJobs.length === 1 ? 'job' : 'jobs'} saved for later
          </p>
        </div>
      </div>

      {/* Search */}
      {savedJobs.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search saved jobs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Count */}
      {savedJobs.length > 0 && (
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-600">
            Showing {filteredJobs.length} of {savedJobs.length} saved jobs
          </p>
        </div>
      )}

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
                        <Badge className="bg-blue-100 text-blue-700 border-blue-300">
                          {job.matchScore}% Match
                        </Badge>
                      )}
                      {job.isApplied && (
                        <Badge className="bg-green-100 text-green-700 border-green-300">
                          ✓ Applied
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
                        <span>{job.posted}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Skills */}
                {job.matchingSkills && job.matchingSkills.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-2">Matching Skills:</p>
                    <div className="flex flex-wrap gap-2">
                      {job.matchingSkills.map((skill) => (
                        <Badge key={skill} variant="outline" className="text-xs">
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
                  {job.source?.toUpperCase() === 'EXTERNAL' && job.externalJobId && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => window.open(job.externalJobId, '_blank')}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  )}
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleUnsaveJob(job.id, job.source || 'internal')}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : savedJobs.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No saved jobs yet</h3>
            <p className="text-gray-600 mb-4">
              Start saving jobs you're interested in to easily find them later.
            </p>
            <Button onClick={() => window.location.hash = '/job-search'}>
              Browse Jobs
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No results found</h3>
            <p className="text-gray-600 mb-4">
              Try a different search term.
            </p>
            <Button variant="outline" onClick={() => setSearchQuery('')}>
              Clear Search
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
