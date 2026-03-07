from rest_framework import serializers
from .models import Article, Comment, UserProfile

class CommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = ['id', 'article', 'author_name', 'text', 'date']
        read_only_fields = ['author_name', 'date']

class ArticleSerializer(serializers.ModelSerializer):
    comments = CommentSerializer(many=True, read_only=True)
    author_name = serializers.ReadOnlyField(source='author.name')

    class Meta:
        model = Article
        fields = ['id', 'title', 'text', 'category', 'created_date', 'author_name', 'comments']
        read_only_fields = ['author_name', 'comments'] 

    def validate_title(self, value):
        if len(value) < 3:
            raise serializers.ValidationError("Заголовок должен быть не короче 3 символов")
        return value