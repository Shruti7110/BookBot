import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Star, TrendingUp, User, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Book {
  id: number;
  title: string;
  author: string;
  genre: string;
  tags: string;
  summary: string;
  price: number;
}

interface UserProfile {
  name: string;
  preferred_genres: string[];
  beloved_books: string[];
}

const Dashboard = () => {
  const [recommendedBooks, setRecommendedBooks] = useState<Book[]>([]);
  const [trendingBooks, setTrendingBooks] = useState<Book[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchUserProfile();
      fetchBooks();
    }
  }, [user]);

  const fetchUserProfile = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('user_database')
      .select('name, preferred_genres, beloved_books')
      .eq('user_id', user.id)
      .single();
    
    if (data) {
      setUserProfile(data);
    }
  };

  const fetchBooks = async () => {
    const { data: allBooks, error } = await supabase
      .from('available_books')
      .select('*');
    
    if (allBooks && userProfile?.preferred_genres) {
      // Filter recommended books based on user preferences
      const recommended = allBooks.filter(book => 
        userProfile.preferred_genres.some(genre => 
          book.genre.toLowerCase().includes(genre.toLowerCase()) ||
          book.tags?.toLowerCase().includes(genre.toLowerCase())
        )
      ).slice(0, 6);
      
      // Simulate trending books (top 4)
      const trending = allBooks.slice(0, 4);
      
      setRecommendedBooks(recommended);
      setTrendingBooks(trending);
    } else if (allBooks) {
      // If no user preferences yet, show first 6 as recommended
      setRecommendedBooks(allBooks.slice(0, 6));
      setTrendingBooks(allBooks.slice(6, 10));
    }
    
    setLoading(false);
  };

  const handleBookClick = (bookId: number) => {
    navigate(`/book/${bookId}`);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-8 h-8 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading your recommendations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-book-warm via-background to-secondary">
      {/* Header */}
      <header className="bg-card/50 backdrop-blur border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">BookBot</h1>
              <p className="text-sm text-muted-foreground">Hello, {userProfile?.name || 'Reader'}!</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/profile')}>
              <User className="w-4 h-4 mr-2" />
              Profile
            </Button>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Trending Books */}
        <section>
          <div className="flex items-center space-x-2 mb-6">
            <TrendingUp className="w-5 h-5 text-accent" />
            <h2 className="text-2xl font-bold text-foreground">Trending Now</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingBooks.map((book) => (
              <Card 
                key={book.id} 
                className="cursor-pointer hover:shadow-lg transition-shadow border-border/50 group"
                onClick={() => handleBookClick(book.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="bg-accent text-accent-foreground">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Trending
                    </Badge>
                    <span className="text-lg font-bold text-primary">${book.price}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-1">
                    {book.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">by {book.author}</p>
                  <Badge variant="outline" className="text-xs">
                    {book.genre}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Recommended Books */}
        <section>
          <div className="flex items-center space-x-2 mb-6">
            <Star className="w-5 h-5 text-book-secondary" />
            <h2 className="text-2xl font-bold text-foreground">Recommended for You</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendedBooks.map((book) => (
              <Card 
                key={book.id} 
                className="cursor-pointer hover:shadow-lg transition-shadow border-border/50 group"
                onClick={() => handleBookClick(book.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="bg-book-secondary/20 text-book-secondary border-book-secondary/30">
                      <Star className="w-3 h-3 mr-1" />
                      For You
                    </Badge>
                    <span className="text-lg font-bold text-primary">${book.price}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-1">
                    {book.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">by {book.author}</p>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      {book.genre}
                    </Badge>
                    {book.tags && (
                      <span className="text-xs text-muted-foreground">
                        +{book.tags.split(',').length} tags
                      </span>
                    )}
                  </div>
                  {book.summary && (
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                      {book.summary.slice(0, 100)}...
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;