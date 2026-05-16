import React, { useEffect, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, ScrollView, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import * as RatingsRepo from '../../repositories/ratings.repository';
import * as Storage from '../../services/storage';

export default function RatingsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [average, setAverage] = useState<{ averageRating: number; totalRatings: number } | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [profileId, setProfileId] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Get the user's own profile ID from stored data
      const userDetails = await Storage.getUserDetails();
      const id = userDetails?.user?._id || userDetails?.user?.id || '';
      setProfileId(id);

      if (id) {
        // Fetch average rating
        const avgResult = await RatingsRepo.getAverageRating(id);
        if (avgResult.success && avgResult.data) {
          setAverage(avgResult.data);
        }

        // Fetch reviews list
        const reviewsResult = await RatingsRepo.getRatingsByTargetId(id, 1, 10);
        if (reviewsResult.success && reviewsResult.data) {
          const data = Array.isArray(reviewsResult.data) ? reviewsResult.data : [];
          setReviews(data);
          setHasMore(data.length >= 10);
        }
      }
    } catch (e: any) {
      console.warn('Could not load ratings', e);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = async () => {
    if (loadingMore || !hasMore || !profileId) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    try {
      const result = await RatingsRepo.getRatingsByTargetId(profileId, nextPage, 10);
      if (result.success && result.data) {
        const data = Array.isArray(result.data) ? result.data : [];
        setReviews(prev => [...prev, ...data]);
        setPage(nextPage);
        setHasMore(data.length >= 10);
      }
    } catch (e) {
      console.warn('Error loading more', e);
    } finally {
      setLoadingMore(false);
    }
  };

  const renderStars = (rating: number) => {
    return '⭐'.repeat(Math.min(Math.max(Math.round(rating), 0), 5));
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ratings & Reviews</Text>
        <View style={{ width: 44 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Average Rating Card */}
          <View style={styles.avgCard}>
            <Text style={styles.avgNumber}>
              {average?.averageRating?.toFixed(1) || '0.0'}
            </Text>
            <Text style={styles.avgStars}>
              {renderStars(average?.averageRating || 0)}
            </Text>
            <Text style={styles.avgCount}>
              Based on {average?.totalRatings || 0} reviews
            </Text>
          </View>

          {/* Reviews List */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Customer Reviews</Text>

            {reviews.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>💬</Text>
                <Text style={styles.emptyTitle}>No Reviews Yet</Text>
                <Text style={styles.emptyText}>
                  Customer reviews will appear here after completed rides.
                </Text>
              </View>
            ) : (
              reviews.map((review, idx) => (
                <View key={review.id || idx} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <View style={styles.reviewerAvatar}>
                      <Text style={styles.reviewerInitial}>
                        {review.reviewerName?.charAt(0)?.toUpperCase() || '?'}
                      </Text>
                    </View>
                    <View style={styles.reviewerInfo}>
                      <Text style={styles.reviewerName}>
                        {review.reviewerName || 'Anonymous'}
                      </Text>
                      <Text style={styles.reviewDate}>
                        {review.createdAt ? formatDate(review.createdAt) : ''}
                      </Text>
                    </View>
                    <View style={styles.ratingBadge}>
                      <Text style={styles.ratingBadgeText}>
                        ⭐ {review.rating}
                      </Text>
                    </View>
                  </View>
                  {review.review ? (
                    <Text style={styles.reviewText}>"{review.review}"</Text>
                  ) : null}
                </View>
              ))
            )}

            {hasMore && reviews.length > 0 && (
              <TouchableOpacity style={styles.loadMoreBtn} onPress={loadMore} disabled={loadingMore}>
                {loadingMore ? (
                  <ActivityIndicator size="small" color={Colors.primary} />
                ) : (
                  <Text style={styles.loadMoreText}>Load More Reviews</Text>
                )}
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14, backgroundColor: Colors.white,
    borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  backButton: { padding: 8, marginLeft: -8 },
  backButtonText: { fontSize: 24, color: Colors.black, fontWeight: '500' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.black },

  // Average Card
  avgCard: {
    backgroundColor: Colors.white, marginHorizontal: 16, marginTop: 16,
    borderRadius: 20, padding: 32, alignItems: 'center',
    elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8,
  },
  avgNumber: { fontSize: 56, fontWeight: '900', color: Colors.black, marginBottom: 4 },
  avgStars: { fontSize: 24, marginBottom: 8 },
  avgCount: { fontSize: 14, color: Colors.grey[500], fontWeight: '600' },

  // Section
  section: { marginHorizontal: 16, marginTop: 24, marginBottom: 32 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.black, marginBottom: 14 },

  // Review Card
  reviewCard: {
    backgroundColor: Colors.white, borderRadius: 16, padding: 16, marginBottom: 10,
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  reviewerAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(244,67,54,0.1)', justifyContent: 'center', alignItems: 'center',
  },
  reviewerInitial: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  reviewerInfo: { flex: 1, marginLeft: 12 },
  reviewerName: { fontSize: 15, fontWeight: '600', color: Colors.black },
  reviewDate: { fontSize: 12, color: Colors.grey[400], marginTop: 2 },
  ratingBadge: {
    backgroundColor: '#fef9c3', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
  },
  ratingBadgeText: { fontSize: 13, fontWeight: '700', color: '#a16207' },
  reviewText: {
    fontSize: 14, color: Colors.grey[600], fontStyle: 'italic', lineHeight: 20,
    paddingLeft: 52,
  },

  // Empty
  emptyState: { alignItems: 'center', paddingVertical: 48 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: Colors.black, marginBottom: 6 },
  emptyText: { fontSize: 14, color: Colors.grey[500], textAlign: 'center', lineHeight: 20 },

  // Load More
  loadMoreBtn: {
    alignItems: 'center', paddingVertical: 14, borderRadius: 12,
    borderWidth: 1, borderColor: Colors.primary, marginTop: 8,
  },
  loadMoreText: { color: Colors.primary, fontSize: 14, fontWeight: '700' },
});
