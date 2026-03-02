from rest_framework import viewsets, permissions
from ..models import Article, UserProfile
from .serializers import ArticleSerializer

class ArticleViewSet(viewsets.ModelViewSet):
    queryset = Article.objects.all().order_by('-created_date')
    serializer_class = ArticleSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def perform_create(self, serializer):
        profile, created = UserProfile.objects.get_or_create(
            email=self.request.user.email,
            defaults={'name': self.request.user.username}
        )
        serializer.save(author=profile)