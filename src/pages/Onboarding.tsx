import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

const genres = [
  'Fiction', 'Non-Fiction', 'Mystery', 'Romance', 'Science Fiction', 
  'Fantasy', 'Biography', 'History', 'Self-Help', 'Thriller', 
  'Horror', 'Poetry', 'Drama', 'Adventure', 'Young Adult'
];

const Onboarding = () => {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    preferred_genres: [] as string[],
    beloved_books: '',
    reading_pace: '',
    format_preference: '',
    language_choice: ''
  });
  
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleGenreChange = (genre: string, checked: boolean) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        preferred_genres: [...prev.preferred_genres, genre]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        preferred_genres: prev.preferred_genres.filter(g => g !== genre)
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    
    try {
      const { error } = await supabase.from('user_database').insert({
        user_id: user.id,
        phone_number: user.phone || '',
        name: formData.name,
        age: parseInt(formData.age),
        preferred_genres: formData.preferred_genres,
        beloved_books: formData.beloved_books.split(',').map(book => book.trim()).filter(Boolean),
        reading_pace: parseInt(formData.reading_pace),
        format_preference: formData.format_preference,
        language_choice: formData.language_choice
      });

      if (error) throw error;

      toast({
        title: "Profile Created!",
        description: "Welcome to BookBot! Let's find your perfect book.",
      });
      
      navigate('/dashboard');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-book-warm via-background to-secondary p-4">
      <div className="max-w-2xl mx-auto py-8">
        <Card className="shadow-lg border-border/50">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-foreground">Tell us about yourself</CardTitle>
            <CardDescription className="text-muted-foreground">
              Help us recommend the perfect books for you
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({...prev, name: e.target.value}))}
                    required
                    className="border-border focus:ring-ring"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="age">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    min="13"
                    max="100"
                    value={formData.age}
                    onChange={(e) => setFormData(prev => ({...prev, age: e.target.value}))}
                    required
                    className="border-border focus:ring-ring"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Preferred Genres *</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {genres.map(genre => (
                    <div key={genre} className="flex items-center space-x-2">
                      <Checkbox
                        id={genre}
                        checked={formData.preferred_genres.includes(genre)}
                        onCheckedChange={(checked) => handleGenreChange(genre, checked as boolean)}
                        className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                      <Label htmlFor={genre} className="text-sm font-medium">
                        {genre}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="beloved_books">Favorite Books (comma separated)</Label>
                <Textarea
                  id="beloved_books"
                  placeholder="e.g., The Great Gatsby, Pride and Prejudice, 1984"
                  value={formData.beloved_books}
                  onChange={(e) => setFormData(prev => ({...prev, beloved_books: e.target.value}))}
                  className="border-border focus:ring-ring"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="reading_pace">Books per month</Label>
                  <Input
                    id="reading_pace"
                    type="number"
                    min="1"
                    max="20"
                    value={formData.reading_pace}
                    onChange={(e) => setFormData(prev => ({...prev, reading_pace: e.target.value}))}
                    className="border-border focus:ring-ring"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="format_preference">Preferred Format</Label>
                  <Select onValueChange={(value) => setFormData(prev => ({...prev, format_preference: value}))}>
                    <SelectTrigger className="border-border focus:ring-ring">
                      <SelectValue placeholder="Select format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="physical">Physical Books</SelectItem>
                      <SelectItem value="ebook">E-books</SelectItem>
                      <SelectItem value="audiobook">Audiobooks</SelectItem>
                      <SelectItem value="any">Any Format</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="language_choice">Preferred Language</Label>
                <Select onValueChange={(value) => setFormData(prev => ({...prev, language_choice: value}))}>
                  <SelectTrigger className="border-border focus:ring-ring">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="spanish">Spanish</SelectItem>
                    <SelectItem value="french">French</SelectItem>
                    <SelectItem value="german">German</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                disabled={loading || !formData.name || !formData.age || formData.preferred_genres.length === 0}
              >
                {loading ? 'Creating Profile...' : 'Complete Setup'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Onboarding;