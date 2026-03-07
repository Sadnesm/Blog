from rest_framework import viewsets, permissions
from .models import Article, Comment, UserProfile
from .serializers import ArticleSerializer, CommentSerializer

class ArticleViewSet(viewsets.ModelViewSet):
    serializer_class = ArticleSerializer

    def get_queryset(self):
        queryset = Article.objects.all().prefetch_related('comments')
        category = self.request.query_params.get('category')
        sort = self.request.query_params.get('sort')

        if category:
            queryset = queryset.filter(category=category)
        
        if sort == 'date':
            queryset = queryset.order_by('-created_date')
        else:
            queryset = queryset.order_by('-id')
            
        return queryset

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        profile, _ = UserProfile.objects.get_or_create(
            user=self.request.user,
            defaults={'name': self.request.user.username, 'email': self.request.user.email or f"{self.request.user.username}@example.com"}
        )
        serializer.save(author=profile)

class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all().order_by('-date')
    serializer_class = CommentSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        profile, _ = UserProfile.objects.get_or_create(
            user=self.request.user,
            defaults={
                'name': self.request.user.username, 
                'email': self.request.user.email or f"{self.request.user.username}@example.com"
            }
        )

        serializer.save(author_name=profile.name)