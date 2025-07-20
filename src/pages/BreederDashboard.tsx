
import React, { useState, useEffect } from 'react';
import ResponsiveLayout from '@/components/ResponsiveLayout';
import AddAnimalModal from '@/components/AddAnimalModal';
import AnalyticsModal from '@/components/AnalyticsModal';
import ScheduleModal from '@/components/ScheduleModal';
import InquiriesModal from '@/components/InquiriesModal';
import ManageListingModal from '@/components/ManageListingModal';
import DocumentUploadModal from '@/components/DocumentUploadModal';
import CreateBusinessProfileModal from '@/components/CreateBusinessProfileModal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Eye, BarChart3, DollarSign, Users, Calendar, ArrowLeft, FileText, Building } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import PayPalSubscriptionButton from '@/components/PayPalSubscriptionButton';
import CommissionCalculator from '@/components/CommissionCalculator';

const BreederDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [myListings] = useState([
    {
      id: '1',
      title: 'Registered Angus Bull',
      price: '$5,100',
      status: 'active',
      views: 142,
      inquiries: 8,
      image: 'https://images.unsplash.com/photo-1493962853295-0fd70327578a'
    }
  ]);

  const [hasBusinessProfile, setHasBusinessProfile] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  const stats = {
    activeListings: 3,
    totalEarnings: '$18,950',
    totalViews: 1234,
    conversionRate: '12%'
  };

  // Modal states
  const [showAddAnimal, setShowAddAnimal] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [showInquiries, setShowInquiries] = useState(false);
  const [showManageListing, setShowManageListing] = useState(false);
  const [showDocumentUpload, setShowDocumentUpload] = useState(false);
  const [showCreateBusiness, setShowCreateBusiness] = useState(false);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string | null>(null);

  useEffect(() => {
    checkBusinessProfile();
  }, [user]);

  const checkBusinessProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('business_profiles')
        .select('id')
        .eq('user_id', user.id)
        .eq('business_type', 'breeder')
        .single();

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
    console.log('Animal added successfully');
  };

  const handleBusinessProfileSuccess = () => {
    setHasBusinessProfile(true);
    toast({
      title: "Success",
      description: "Your breeder profile will now appear in the Find Breeders section!",
    });
  };

  return (
    <ResponsiveLayout showFooter={false}>
      {/* Header Section */}
      <section className="bg-bidbreed-brand-green text-white py-8">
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

      {/* Business Profile Alert */}
      {!isLoadingProfile && !hasBusinessProfile && (
        <section className="py-4 bg-yellow-50 border-b">
          <div className="container mx-auto px-4">
            <Card className="bg-yellow-100 border-yellow-300">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-yellow-800">Create Your Breeder Profile</h3>
                    <p className="text-sm text-yellow-700">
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
          </div>
        </section>
      )}

      {/* Stats Cards */}
      <section className="py-6 bg-bidbreed-light-gray">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-2">
                  <BarChart3 className="h-5 w-5 text-bidbreed-purple" />
                </div>
                <div className="text-2xl font-bold text-bidbreed-dark-text">{stats.activeListings}</div>
                <p className="text-sm text-gray-600">Active Listings</p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-2">
                  <DollarSign className="h-5 w-5 text-bidbreed-purple" />
                </div>
                <div className="text-2xl font-bold text-bidbreed-dark-text">{stats.totalEarnings}</div>
                <p className="text-sm text-gray-600">Total Earnings</p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-2">
                  <Eye className="h-5 w-5 text-bidbreed-purple" />
                </div>
                <div className="text-2xl font-bold text-bidbreed-dark-text">{stats.totalViews}</div>
                <p className="text-sm text-gray-600">Total Views</p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-2">
                  <Users className="h-5 w-5 text-bidbreed-purple" />
                </div>
                <div className="text-2xl font-bold text-bidbreed-dark-text">{stats.conversionRate}</div>
                <p className="text-sm text-gray-600">Conversion Rate</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-bidbreed-dark-text mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              <Button 
                className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple h-16 flex flex-col gap-1 rounded-full"
                onClick={() => setShowAddAnimal(true)}
              >
                <Plus className="h-5 w-5" />
                <span className="text-xs">Add Animal</span>
              </Button>
              <Button 
                variant="outline" 
                className="border-bidbreed-purple text-bidbreed-purple hover:bg-bidbreed-purple hover:text-white h-16 flex flex-col gap-1 rounded-full"
                onClick={() => setShowAnalytics(true)}
              >
                <BarChart3 className="h-5 w-5" />
                <span className="text-xs">Analytics</span>
              </Button>
              <Button 
                variant="outline" 
                className="border-bidbreed-purple text-bidbreed-purple hover:bg-bidbreed-purple hover:text-white h-16 flex flex-col gap-1 rounded-full"
                onClick={() => setShowSchedule(true)}
              >
                <Calendar className="h-5 w-5" />
                <span className="text-xs">Schedule</span>
              </Button>
              <Button 
                variant="outline" 
                className="border-bidbreed-purple text-bidbreed-purple hover:bg-bidbreed-purple hover:text-white h-16 flex flex-col gap-1 rounded-full"
                onClick={() => setShowInquiries(true)}
              >
                <Users className="h-5 w-5" />
                <span className="text-xs">Inquiries</span>
              </Button>
              <Button 
                variant="outline" 
                className="border-bidbreed-purple text-bidbreed-purple hover:bg-bidbreed-purple hover:text-white h-16 flex flex-col gap-1 rounded-full"
                onClick={() => setShowDocumentUpload(true)}
              >
                <FileText className="h-5 w-5" />
                <span className="text-xs">Documents</span>
              </Button>
              <Button 
                variant="outline" 
                className="border-bidbreed-purple text-bidbreed-purple hover:bg-bidbreed-purple hover:text-white h-16 flex flex-col gap-1 rounded-full"
                onClick={() => setShowCreateBusiness(true)}
              >
                <Building className="h-5 w-5" />
                <span className="text-xs">Business</span>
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
              {myListings.map(listing => (
                <Card key={listing.id}>
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      <img 
                        src={listing.image} 
                        alt={listing.title}
                        className="w-full md:w-16 h-32 md:h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1 space-y-2">
                        <h3 className="font-semibold text-bidbreed-dark-text text-sm md:text-base">{listing.title}</h3>
                        <div className="grid grid-cols-3 gap-2 text-xs md:text-sm">
                          <div>
                            <p className="text-gray-600">Price</p>
                            <p className="font-bold text-bidbreed-purple">{listing.price}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Views</p>
                            <p className="font-semibold">{listing.views}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Inquiries</p>
                            <p className="font-semibold">{listing.inquiries}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-row md:flex-col items-center md:items-end gap-2 mt-2 md:mt-0">
                        <Badge className="bg-green-100 text-green-800">
                          {listing.status}
                        </Badge>
                        <Button 
                          size="sm" 
                          className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple w-full md:w-auto"
                          onClick={() => handleManageListing(listing.id)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Manage
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
            
            <TabsContent value="records" className="mt-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-gray-600">Your breeding records and lineage information will appear here.</p>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="analytics" className="mt-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-gray-600">Detailed analytics and performance metrics will appear here.</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          
          {/* PayPal Subscription and Commission Calculator */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            <PayPalSubscriptionButton />
            <CommissionCalculator />
          </div>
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
