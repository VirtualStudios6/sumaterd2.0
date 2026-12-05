import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArticleMasthead,
  ArticleMeta,
  ArticleSignature,
  CategoryBadge,
  FitImage,
  MarkdownContent,
  signatureFor,
} from '../../components/ArticleParts'
import { AuthorBox } from '../../components/AuthorParts'
import { getAuthorById } from '../../services/authors'
import { useAdmin } from '../../features/admin/AdminProvider'
import { ErrorState, Spinner } from '../../components/Ui'
import { getArticleById } from '../../services/articles'
import type { Article, Author } from '../../types'
export function ArticlePreviewPage() {
  const { id = '' } = useParams()
  const [article, setArticle] = useState<Article | null>()
  const { profile } = useAdmin()
  const [author, setAuthor] = useState<Author | null>(null)
  useEffect(() => {
    if (!article?.authorProfileId) return setAuthor(null)
    getAuthorById(article.authorProfileId)
      .then(setAuthor)
      .catch(() => setAuthor(null))
  }, [article?.authorProfileId])
  useEffect(() => {
    getArticleById(id)
      .then(setArticle)
      .catch(() => setArticle(null))
  }, [id])
  if (article === undefined) return <Spinner />
  if (!article) return <ErrorState message="No pudimos abrir esta vista previa." />
  return (
    <>
      <div className="preview-bar">
        <span>Vista previa · {article.status === 'draft' ? 'Borrador' : 'Publicado'}</span>
        <Link to={`/admin/articles/${id}/edit`}>Volver al editor</Link>
      </div>
      <article className="article-page preview">
        <div className="narrow">
          <ArticleMasthead article={article} />
        </div>
        <header className="article-header narrow">
          <CategoryBadge category={article.category} />
          <h1>{article.title}</h1>
          <p className="dek">{article.summary}</p>
          <ArticleMeta article={article} />
        </header>
        {article.coverImage && (
          <figure className="article-cover">
            <FitImage src={article.coverImage} alt={article.coverImageAlt} natural priority />
          </figure>
        )}
        <div className="narrow">
          <MarkdownContent content={article.content} />
          <ArticleSignature
            {...(author || article.publisher?.name || !profile
              ? signatureFor(article, author)
              : {
                  publisher: { ...profile, name: profile.displayName },
                  label: 'Publicado por',
                  showPhoto: true,
                })}
          />
          {author && <AuthorBox author={author} />}
        </div>
      </article>
    </>
  )
}
