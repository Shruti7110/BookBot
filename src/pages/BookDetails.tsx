import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ShoppingCart } from 'lucide-react';

interface Book {
  id: number;
  title: string;
  author: string;
  genre: string;
  tags: string;
  summary: string;
  price: number;
}

const BookDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBackCover, setShowBackCover] = useState(false);

  useEffect(() => {
    if (id) {
      fetchBook();
    }
  }, [id]);

  const fetchBook = async () => {
    const { data, error } = await supabase
      .from('available_books')
      .select('*')
      .eq('id', parseInt(id!))
      .single();
    
    if (data) {
      setBook(data);
    }
    setLoading(false);
  };

  const handleBuyClick = () => {
    navigate('/payment', { state: { book } });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading book details...</p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Book not found</p>
          <Button onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-book-warm via-background to-secondary">
      {/* Header */}
      <header className="bg-card/50 backdrop-blur border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/dashboard')}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Books
          </Button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Book Cover Section */}
          <div className="space-y-4">
            <Card 
              className="aspect-[3/4] bg-gradient-to-br from-primary/20 via-book-secondary/10 to-accent/20 border-border/50 cursor-pointer group relative overflow-hidden"
              onClick={() => setShowBackCover(!showBackCover)}
            >
              <CardContent className="p-8 h-full flex flex-col justify-between">
                {!showBackCover ? (
                  // Front Cover
                  <div className="text-center space-y-4">
                    <div className="space-y-2">
                      <h1 className="text-2xl font-bold text-foreground leading-tight">
                        {book.title}
                      </h1>
                      <p className="text-lg text-muted-foreground">
                        by {book.author}
                      </p>
                    </div>
                    
                    <div className="flex-1 flex items-center justify-center">
                      <div className="w-24 h-24 bg-primary/30 rounded-full flex items-center justify-center">
                        <span className="text-3xl font-bold text-primary">
                          {book.title.charAt(0)}
                        </span>
                      </div>
                    </div>
                    
                    <Badge variant="secondary" className="bg-book-secondary/20 text-book-secondary">
                      {book.genre}
                    </Badge>
                  </div>
                ) : (
                  // Back Cover
                  <div className="space-y-4">
                    <div className="text-center">
                      <h2 className="text-xl font-semibold text-foreground mb-2">About this book</h2>
                    </div>
                    
                    <div className="text-sm text-muted-foreground space-y-3">
                      <p>{book.summary}</p>
                      
                      {book.tags && (
                        <div className="space-y-2">
                          <p className="font-medium text-foreground">Tags:</p>
                          <div className="flex flex-wrap gap-1">
                            {book.tags.split(',').map((tag, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {tag.trim()}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="text-center pt-4">
                      <p className="text-xs text-muted-foreground">
                        Tap to see front cover
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
              
              {/* Slide indicator */}
              <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2">
                <div className="flex space-x-1">
                  <div className={`w-2 h-2 rounded-full ${!showBackCover ? 'bg-primary' : 'bg-muted'}`} />
                  <div className={`w-2 h-2 rounded-full ${showBackCover ? 'bg-primary' : 'bg-muted'}`} />
                </div>
              </div>
            </Card>
            
            <p className="text-center text-sm text-muted-foreground">
              Tap the cover to flip between front and back
            </p>
          </div>

          {/* Book Details Section */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">{book.title}</h1>
              <p className="text-xl text-muted-foreground mb-4">by {book.author}</p>
              
              <div className="flex items-center space-x-3 mb-6">
                <Badge variant="secondary" className="bg-book-secondary/20 text-book-secondary">
                  {book.genre}
                </Badge>
                <span className="text-2xl font-bold text-primary">${book.price}</span>
              </div>
            </div>

            {/* Summary */}
            <Card className="border-border/50">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-3">Summary</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {book.summary}
                </p>
              </CardContent>
            </Card>

            {/* Tags */}
            {book.tags && (
              <Card className="border-border/50">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {book.tags.split(',').map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-sm">
                        {tag.trim()}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Buy Button */}
            <div className="sticky bottom-4">
              <Button 
                onClick={handleBuyClick}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg py-6"
                size="lg"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Buy for ${book.price}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;