import React from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { Button, Card, Badge } from "@/components/ui-elements";
import { formatCurrency } from "@/lib/utils";
import { useListProducts } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Download, ShoppingCart, AlertCircle, Key } from "lucide-react";

export default function Home() {
  const { data: products, isLoading, error } = useListProducts();

  const activeProducts = products?.filter(p => p.isActive) || [];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Abstract technology background" 
            className="w-full h-full object-cover opacity-40 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/80 to-background" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="mb-6 py-1.5 px-4 text-sm backdrop-blur-md bg-primary/10 border-primary/20">
              <Key className="w-4 h-4 mr-2 inline-block" />
              Secure Digital Licensing
            </Badge>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-primary">
              Premium Digital Assets
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Instant delivery. Hardware-bound security. 
              Get your unique license key immediately upon purchase and activate it on your device.
            </p>
            <div className="flex justify-center gap-4">
              <Button size="lg" variant="glow" onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}>
                Browse Catalog
              </Button>
              <Link href="/activate">
                <Button size="lg" variant="outline" className="backdrop-blur-md bg-background/50">
                  Activate Existing Key
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Products Grid */}
      <section id="products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-display font-bold">Featured Products</h2>
            <p className="text-muted-foreground mt-2">Discover our top-rated software and tools</p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="h-96 animate-pulse bg-muted/50 border-none" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-destructive/10 rounded-3xl border border-destructive/20">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h3 className="text-xl font-bold text-foreground">Failed to load products</h3>
            <p className="text-muted-foreground mt-2">Please try refreshing the page.</p>
          </div>
        ) : activeProducts.length === 0 ? (
          <div className="text-center py-20 bg-card/30 rounded-3xl border border-border/50">
            <Download className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-bold text-foreground">No products available</h3>
            <p className="text-muted-foreground mt-2">Check back later for new releases.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {activeProducts.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <Card className="group h-full flex flex-col bg-card/60 hover:bg-card border-border/40 hover:border-primary/50 transition-all duration-500 overflow-hidden shadow-none hover:shadow-[0_10px_40px_rgba(0,255,255,0.1)] hover:-translate-y-1">
                  <div className="aspect-video w-full bg-muted overflow-hidden relative">
                    {product.imageUrl ? (
                      <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary to-background">
                        <Key className="w-12 h-12 text-muted-foreground/30" />
                      </div>
                    )}
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-background/80 backdrop-blur-md font-bold text-sm px-3 py-1 border-border">
                        {formatCurrency(product.price)}
                      </Badge>
                    </div>
                    <div className="absolute top-4 left-4">
                      <Badge variant="outline" className="bg-background/80 backdrop-blur-md uppercase tracking-wider text-[10px]">
                        {product.category}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{product.name}</h3>
                    <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-1">
                      {product.description}
                    </p>
                    
                    <Link href={`/product/${product.id}`} className="block w-full">
                      <Button className="w-full group/btn" variant="outline">
                        <ShoppingCart className="w-4 h-4 mr-2 group-hover/btn:scale-110 transition-transform" />
                        Purchase License
                      </Button>
                    </Link>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </Layout>
  );
}
