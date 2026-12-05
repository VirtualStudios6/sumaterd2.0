import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArticleMasthead,
  ArticleMeta,
  ArticleSignature,
  CategoryBadge,
  MarkdownContent,
  publisherOf,
} from '../../components/ArticleParts'
import { useAdmin } from '../../features/admin/AdminProvider'
import { ErrorState, Spinner } from '../../components/Ui'
import { getArticleById } from '../../services/articles'
import type { Article } from '../../types'
export function ArticlePreviewPage() {
  const { id = '' } = useParams()
  const [article, setArticle] = useState<Article | null>()
  const { profile } = useAdmin()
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
            <img src={article.coverImage} alt={article.coverImageAlt} />
          </figure>
        )}
        <div className="narrow">
          <MarkdownContent content={article.content} />
          <ArticleSignature
            publisher={
              article.publisher?.name || !profile
                ? publisherOf(article)
                : { ...profile, name: profile.displayName }
            }
          />
        </div>
      </article>
    </>
  )
}
