from rest_framework import viewsets, permissions
from .models import Article, Comment, UserProfile
from .serializers import ArticleSerializer, CommentSerializer

class ArticleViewSet(viewsets.ModelViewSet):
    serializer_class = ArticleSerializer

    def get_queryset(self):
        queryset = Article.objects.all()
        category = self.request.query_params.get('category')
        sort = self.request.query_params.get('sort')

        if category:
            queryset = queryset.filter(category=category)
        if sort == 'date':
            queryset = queryset.order_by('-created_date')
        return queryset

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        current_user = self.request.user
        
        profile, created = UserProfile.objects.get_or_create(
            user=current_user,
            defaults={
                'name': current_user.username,
                'email': current_user.email or f"{current_user.username}@example.com",
                'hashed_password': 'jwt_managed'
            }
        )
        
        serializer.save(author=profile)


class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer
    permission_classes = [permissions.AllowAny]