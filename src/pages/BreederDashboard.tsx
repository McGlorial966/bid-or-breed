import React, { useState, useEffect } from 'react';
import ResponsiveLayout from '@/components/ResponsiveLayout';
import AddAnimalModal from '@/components/AddAnimalModal';
import AnalyticsModal from '@/components/AnalyticsModal';
import ScheduleModal from '@/components/ScheduleModal';
import InquiriesModal from '@/components/InquiriesModal';
import ManageListingModal from '@/components/ManageListingModal';
import DocumentUploadModal from '@/components/DocumentUploadModal';
import CreateBusinessProfileModal from '@/components/CreateBusinessProfileModal';
import CommissionCalculatorModal from '@/components/CommissionCalculatorModal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Eye, BarChart3, DollarSign, Users, Calendar, ArrowLeft, FileText, Building, Calculator } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useBreederDashboardStats } from '@/hooks/useDashboardStats';

const BreederDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [hasBusinessProfile, setHasBusinessProfile] = useState(false);
  const [businessProfile, setBusinessProfile] = useState<any>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  // Real-time stats and listings
  const { stats, myListings, isLoading: statsLoading, refresh: refreshStats } = useBreederDashboardStats();

  // Modal states
  const [showAddAnimal, setShowAddAnimal] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [showInquiries, setShowInquiries] = useState(false);
  const [showManageListing, setShowManageListing] = useState(false);
  const [showDocumentUpload, setShowDocumentUpload] = useState(false);
  const [showCreateBusiness, setShowCreateBusiness] = useState(false);
  const [showCommissionCalculator, setShowCommissionCalculator] = useState(false);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string | null>(null);

  useEffect(() => {
    checkBusinessProfile();
  }, [user]);

  const checkBusinessProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('business_profiles')
        .select('*')
        .eq('user_id', user.id)
        .eq('business_type', 'breeder')
        .maybeSingle();

      if (error) throw error;
      setBusinessProfile(data || null);
      setHasBusinessProfile(!!data);
    } catch (error) {
      console.error('Error checking business profile:', error);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const handleManageListing = (animalId: string) => {
    setSelectedAnimalId(animalId);
    setShowManageListing(true);
  };

  const handleAnimalAdded = () => {
    toast({
      title: "Success",
      description: "Animal added successfully!"
    });
    refreshStats();
  };

  const handleBusinessProfileSuccess = () => {
    checkBusinessProfile();
    toast({
      title: "Success",
      description: "Your breeder profile will now appear in the Find Breeders section!",
    });
  };

  const handleBusinessProfileDeleted = () => {
    setHasBusinessProfile(false);
    setBusinessProfile(null);
    toast({ title: 'Business profile removed' });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Available</Badge>;
      case 'sold':
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Sold</Badge>;
      case 'reserved':
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">Reserved</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400">{status}</Badge>;
    }
  };

  return (
    <ResponsiveLayout showFooter={false}>
      {/* Header Section */}
      <section className="bg-green-600 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="text-white hover:bg-white/20 p-2 mr-3"
            >
              <ArrowLeft size={20} />
            </Button>
          </div>
          <div className="text-center">
            <h1 className="text-2xl md:text-4xl font-bold mb-2">Breeder Dashboard</h1>
            <p className="text-sm md:text-xl text-white/90 max-w-2xl mx-auto">
              Manage your animals and track your breeding business
            </p>
          </div>
        </div>
      </section>

      {/* Business Profile Section */}
      {!isLoadingProfile && (
        <section className="py-4 border-b">
          <div className="container mx-auto px-4">
            {hasBusinessProfile && businessProfile ? (
              <Card>
                <CardContent className="p-4">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex items-center gap-3 flex-1">
                      <img
                        src={businessProfile.business_logo_url || '/placeholder.svg'}
                        alt={businessProfile.business_name}
                        className="h-14 w-14 rounded-full object-cover border"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold truncate">{businessProfile.business_name}</h3>
                          {businessProfile.is_active && (
                            <Badge className="bg-green-100 text-green-800">Live</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {businessProfile.business_description || 'No description yet.'}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => navigate(`/breeders/${user?.id}`)}>
                        <Eye className="h-4 w-4 mr-1" /> Public view
                      </Button>
                      <Button size="sm" onClick={() => setShowCreateBusiness(true)}>
                        <Building className="h-4 w-4 mr-1" /> Manage
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-yellow-100 dark:bg-yellow-900/50 border-yellow-300 dark:border-yellow-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div>
                      <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">Create Your Breeder Profile</h3>
                      <p className="text-sm text-yellow-700 dark:text-yellow-300">
                        Set up your business profile to appear in the Find Breeders section and attract more customers.
                      </p>
                    </div>
                    <Button
                      onClick={() => setShowCreateBusiness(true)}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white"
                    >
                      <Building className="h-4 w-4 mr-2" />
                      Create Profile
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      )}

      {/* Stats Cards */}
      <section className="py-6 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {statsLoading ? (
              <>
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="text-center">
                    <CardContent className="pt-6">
                      <Skeleton className="h-5 w-5 mx-auto mb-2" />
                      <Skeleton className="h-8 w-16 mx-auto mb-2" />
                      <Skeleton className="h-4 w-20 mx-auto" />
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : (
              <>
                <Card className="text-center">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-center mb-2">
                      <BarChart3 className="h-5 w-5 text-primary" />
                    </div>
                    <div className="text-2xl font-bold">{stats.activeListings}</div>
                    <p className="text-sm text-muted-foreground">Active Listings</p>
                  </CardContent>
                </Card>
                
                <Card className="text-center">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-center mb-2">
                      <DollarSign className="h-5 w-5 text-primary" />
                    </div>
                    <div className="text-2xl font-bold">${stats.totalEarnings.toLocaleString()}</div>
                    <p className="text-sm text-muted-foreground">Total Earnings</p>
                  </CardContent>
                </Card>
                
                <Card className="text-center">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-center mb-2">
                      <Eye className="h-5 w-5 text-primary" />
                    </div>
                    <div className="text-2xl font-bold">{stats.totalViews.toLocaleString()}</div>
                    <p className="text-sm text-muted-foreground">Total Views</p>
                  </CardContent>
                </Card>
                
                <Card className="text-center">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-center mb-2">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div className="text-2xl font-bold">{stats.conversionRate}%</div>
                    <p className="text-sm text-muted-foreground">Conversion Rate</p>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              <Button 
                className="h-16 flex flex-col gap-1 rounded-full"
                onClick={() => setShowAddAnimal(true)}
              >
                <Plus className="h-5 w-5" />
                <span className="text-xs">Add Animal</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-16 flex flex-col gap-1 rounded-full"
                onClick={() => setShowAnalytics(true)}
              >
                <BarChart3 className="h-5 w-5" />
                <span className="text-xs">Analytics</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-16 flex flex-col gap-1 rounded-full"
                onClick={() => setShowSchedule(true)}
              >
                <Calendar className="h-5 w-5" />
                <span className="text-xs">Schedule</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-16 flex flex-col gap-1 rounded-full"
                onClick={() => setShowInquiries(true)}
              >
                <Users className="h-5 w-5" />
                <span className="text-xs">Inquiries</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-16 flex flex-col gap-1 rounded-full"
                onClick={() => setShowDocumentUpload(true)}
              >
                <FileText className="h-5 w-5" />
                <span className="text-xs">Documents</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-16 flex flex-col gap-1 rounded-full"
                onClick={() => setShowCommissionCalculator(true)}
              >
                <Calculator className="h-5 w-5" />
                <span className="text-xs">Calculator</span>
              </Button>
            </div>
          </div>

          {/* Tabs Section */}
          <Tabs defaultValue="listings" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="listings">My Listings</TabsTrigger>
              <TabsTrigger value="records">Breeding Records</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>
            
            <TabsContent value="listings" className="space-y-4 mt-6">
              {statsLoading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <Skeleton className="w-16 h-16 rounded-lg" />
                          <div className="flex-1">
                            <Skeleton className="h-5 w-48 mb-2" />
                            <Skeleton className="h-4 w-32" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : myListings.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <Plus className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No listings yet.</p>
                    <Button className="mt-4" onClick={() => setShowAddAnimal(true)}>
                      Add Your First Animal
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                myListings.map(listing => (
                  <Card key={listing.id}>
                    <CardContent className="p-4">
                      <div className="flex flex-col md:flex-row md:items-center gap-4">
                        <div className="w-full md:w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                          <Eye className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <div className="flex-1 space-y-2">
                          <h3 className="font-semibold text-sm md:text-base">{listing.name}</h3>
                          <div className="grid grid-cols-3 gap-2 text-xs md:text-sm">
                            <div>
                              <p className="text-muted-foreground">Price</p>
                              <p className="font-bold text-primary">${listing.price.toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Views</p>
                              <p className="font-semibold">{listing.views}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Inquiries</p>
                              <p className="font-semibold">{listing.inquiries}</p>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-row md:flex-col items-center md:items-end gap-2 mt-2 md:mt-0">
                          {getStatusBadge(listing.status)}
                          <Button 
                            size="sm" 
                            onClick={() => handleManageListing(listing.id)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Manage
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
            
            <TabsContent value="records" className="mt-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Your breeding records and lineage information will appear here.</p>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="analytics" className="mt-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Detailed analytics and performance metrics will appear here.</p>
                  <Button className="mt-4" variant="outline" onClick={() => setShowAnalytics(true)}>
                    View Analytics
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Modals */}
      <AddAnimalModal 
        isOpen={showAddAnimal} 
        onClose={() => setShowAddAnimal(false)}
        onAnimalAdded={handleAnimalAdded}
      />
      <AnalyticsModal isOpen={showAnalytics} onClose={() => setShowAnalytics(false)} />
      <ScheduleModal isOpen={showSchedule} onClose={() => setShowSchedule(false)} />
      <InquiriesModal isOpen={showInquiries} onClose={() => setShowInquiries(false)} />
      <DocumentUploadModal isOpen={showDocumentUpload} onClose={() => setShowDocumentUpload(false)} />
      <CreateBusinessProfileModal
        isOpen={showCreateBusiness}
        onClose={() => setShowCreateBusiness(false)}
        businessType="breeder"
        onSuccess={handleBusinessProfileSuccess}
      />
      <CommissionCalculatorModal
        isOpen={showCommissionCalculator}
        onClose={() => setShowCommissionCalculator(false)}
      />
      {selectedAnimalId && (
        <ManageListingModal
          isOpen={showManageListing}
          onClose={() => {
            setShowManageListing(false);
            setSelectedAnimalId(null);
          }}
          animalId={selectedAnimalId}
        />
      )}
    </ResponsiveLayout>
  );
};

export default BreederDashboard;
