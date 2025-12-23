import { useState, useEffect } from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import {
  MapPin, Calendar, Briefcase, FileText, Search
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { Application } from '../../types/job';
import { toast } from 'sonner';

export default function Applications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [filteredApplications, setFilteredApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  useEffect(() => {
    loadApplications();
  }, [selectedStatus]);

  useEffect(() => {
    filterApplications();
  }, [applications, searchQuery]);

  const loadApplications = async () => {
    try {
      setIsLoading(true);
      const statusFilter = selectedStatus === 'all' ? undefined : selectedStatus;
      const data = await jobService.getApplications(0, 50, statusFilter);
      setApplications(data);
    } catch (error: any) {
      console.error('Error loading applications:', error);
      toast.error(error.message || 'Failed to load applications');
    } finally {
      setIsLoading(false);
    }
  };

  const filterApplications = () => {
    if (!searchQuery) {
      setFilteredApplications(applications);
      return;
    }
    const q = searchQuery.toLowerCase();
    const filtered = applications.filter(app =>
      app.jobTitle.toLowerCase().includes(q) ||
      app.company.toLowerCase().includes(q) ||
      (app.location?.toLowerCase().includes(q))
    );
    setFilteredApplications(filtered);
  };

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return dateString;
    }
  };

  // Withdraw with immediate UI update
  const handleWithdraw = async (applicationId: number) => {
    if (!confirm('Are you sure you want to withdraw this application?')) return;
    try {
      await jobService.withdrawApplication(applicationId);
      toast.success('Application withdrawn successfully');
      setApplications(prev =>
        prev.map(app => app.id === applicationId ? { ...app, status: 'WITHDRAWN' } : app)
      );
    } catch (error: any) {
      toast.error(error.message || 'Failed to withdraw application');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 mt-8">
        <h1 className="text-3xl mb-2">Applications</h1>
        <p className="text-gray-600">Loading your applications...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 md:px-0 max-w-7xl mx-auto">
      {/* Simplified header */}
      <div>
        <h1 className="text-3xl mb-2 font-semibold text-gray-900">Applications</h1>
        <p className="text-gray-600">
          {filteredApplications.length} {filteredApplications.length === 1 ? 'application' : 'applications'} shown
        </p>
      </div>

      {/* Filters */}
      {applications.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search applications..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Application List */}
      {filteredApplications.length > 0 ? (
        <div className="space-y-4">
          {filteredApplications.map(app => (
            <Card key={app.id} className="hover:shadow-lg transition-shadow" tabIndex={0} role="article">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold">{app.jobTitle}</h3>
                    <p className="text-gray-700 mb-1">{app.company}</p>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                      {app.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{app.location}</span>}
                      <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />Applied {formatDate(app.appliedDate)}</span>
                      <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" />{app.source}</span>
                    </div>
                  </div>
                  <Badge className={`py-1 px-2 rounded border capitalize ${
                    app.status === 'WITHDRAWN' ? 'bg-gray-100 text-gray-700 border-gray-300 line-through' :
                      app.status === 'APPLIED' ? 'bg-blue-100 text-blue-700 border-blue-300' :
                      app.status === 'UNDER_REVIEW' ? 'bg-purple-100 text-purple-700 border-purple-300' :
                      app.status === 'INTERVIEW' ? 'bg-yellow-100 text-yellow-700 border-yellow-300' :
                      app.status === 'OFFER' ? 'bg-green-100 text-green-700 border-green-300' :
                      app.status === 'REJECTED' ? 'bg-red-100 text-red-700 border-red-300' : 'bg-gray-100 text-gray-700 border-gray-300'
                  }`}>
                    {app.status.replace('_', ' ')}
                  </Badge>
                </div>

                {app.interviewDate && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                    <p className="text-sm text-yellow-800"><strong>Interview Scheduled:</strong> {formatDate(app.interviewDate)}</p>
                  </div>
                )}

                {app.notes && (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
                    <p className="text-sm text-gray-700"><strong>Notes:</strong> {app.notes}</p>
                  </div>
                )}

                {app.coverLetter && (
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-1">Cover Letter:</p>
                    <p className="text-sm text-gray-600 line-clamp-2">{app.coverLetter}</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {app.resumeUrl && (
                    <Button size="sm" variant="outline" onClick={() => window.open(app.resumeUrl, '_blank')} aria-label="View resume">
                      <FileText className="w-4 h-4 mr-1" /> View Resume
                    </Button>
                  )}
                  {(app.status === 'APPLIED' || app.status === 'UNDER_REVIEW') && (
                    <Button size="sm" variant="outline" onClick={() => handleWithdraw(app.id)} className="text-red-600 hover:text-red-700">
                      Withdraw Application
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : applications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
            <p className="text-gray-600 mb-4">Start applying to jobs to track your application progress here.</p>
            <Button onClick={() => window.location.hash = '/job-search'}>Browse Jobs</Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No results found</h3>
            <p className="text-gray-600 mb-4">Try a different search term or filter.</p>
            <Button variant="outline" onClick={() => { setSearchQuery(''); setSelectedStatus('all'); }}>Clear Filters</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
