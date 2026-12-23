"use client";

import Image from "next/image";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { MarketplaceIcon } from "@/app/components/marketplace-icons";
import type { MarketplaceProductDetail } from "../../product-data";
import styles from "./product-details.module.css";

const PAGE_SIZE = 3;
const sampleReviews = [
  { id: 1, name: "Ali Khan", rating: 5, date: "Dec 20, 2026", title: "Excellent value", text: "The item matched its description and arrived from the local store in perfect condition.", helpful: 12 },
  { id: 2, name: "Sara Malik", rating: 4, date: "Dec 18, 2026", title: "Good buying experience", text: "Clear information, fair price and useful delivery updates throughout the order.", helpful: 8 },
  { id: 3, name: "Usman Ahmed", rating: 5, date: "Dec 15, 2026", title: "Great service", text: "The seller confirmed availability promptly and my order was packed carefully.", helpful: 5 },
  { id: 4, name: "Ayesha R.", rating: 3, date: "Dec 12, 2026", title: "Room for improvement", text: "The product was as described, although the delivery took longer than expected.", helpful: 3 },
  { id: 5, name: "Hassan M.", rating: 2, date: "Dec 10, 2026", title: "Delivery needs improvement", text: "I would have liked more communication about the delivery time.", helpful: 2 },
];

function Stars({ rating }: { rating: number }) {
  return (
    <span className={styles.stars} role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className={styles.starSlot}>
          <MarketplaceIcon name="star" filled />
          <span style={{ width: `${Math.min(1, Math.max(0, rating - index)) * 100}%` }}>
            <MarketplaceIcon name="star" filled />
          </span>
        </span>
      ))}
    </span>
  );
}

export function ProductReviews({ product }: { product: MarketplaceProductDetail }) {
  const [ratingFilter, setRatingFilter] = useState("all");
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);
  const [helpful, setHelpful] = useState<number[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [draftRating, setDraftRating] = useState(5);
  const [draftText, setDraftText] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState("");
  const [draft, setDraft] = useState<{ rating: number; text: string; photos: string[] } | null>(null);
  const totalRatings = product.ratingCounts.reduce((sum, count) => sum + count, 0);
  const filtered = sampleReviews.filter((review) => ratingFilter === "all" || review.rating === Number(ratingFilter));
  const ordered = [...filtered].sort((a, b) => {
    if (sort === "highest") return b.rating - a.rating;
    if (sort === "lowest") return a.rating - b.rating;
    if (sort === "helpful") return (b.helpful + Number(helpful.includes(b.id))) - (a.helpful + Number(helpful.includes(a.id)));
    return a.id - b.id;
  });
  const pages = Math.max(1, Math.ceil(ordered.length / PAGE_SIZE));
  const visible = ordered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function selectPhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    setPhotoError("");
    if (files.length > 3 || files.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)) {
      setPhotoError("Choose up to three JPG, PNG or WebP photos, each under 5 MB.");
      event.target.value = "";
      return;
    }
    try {
      const images = await Promise.all(files.map((file) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      })));
      setPhotos(images);
    } catch {
      setPhotoError("The selected photos could not be read. Please try again.");
    }
  }

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draftText.trim()) return;
    setDraft({ rating: draftRating, text: draftText.trim(), photos });
    setFormOpen(false);
    setDraftText("");
    setPhotos([]);
  }

  return (
    <section id="reviews" className={styles.detailsSection} tabIndex={-1}>
      <div className={styles.feedbackHeading}>
        <div><h2>Ratings &amp; reviews</h2><p>Sample customer feedback for this prototype</p></div>
        <button className={styles.secondaryAction} type="button" onClick={() => setFormOpen((open) => !open)}>Write a review</button>
      </div>
      <div className={styles.ratingSummary}>
        <div className={styles.ratingScore}>
          <strong>{product.rating}<small>/5</small></strong>
          <Stars rating={Number(product.rating)} />
          <p>{totalRatings.toLocaleString("en-PK")} ratings</p>
        </div>
        <div className={styles.ratingBreakdown}>
          {product.ratingCounts.map((count, index) => (
            <button key={index} type="button" className={ratingFilter === String(5 - index) ? styles.selectedRating : ""} onClick={() => { setRatingFilter(String(5 - index)); setPage(1); }} aria-label={`Filter ${5 - index}-star reviews`}>
              <span>{5 - index} <MarketplaceIcon name="star" filled /></span>
              <span className={styles.ratingTrack}><span style={{ width: `${count / totalRatings * 100}%` }} /></span>
              <span>{count}</span>
            </button>
          ))}
        </div>
      </div>
      {formOpen && (
        <form className={styles.feedbackForm} onSubmit={submitReview}>
          <h3>Your review</h3>
          <p>Preview your review here. Order verification and publishing will be connected later.</p>
          <label>Rating
            <select value={draftRating} onChange={(event) => setDraftRating(Number(event.target.value))}>
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} star{value === 1 ? "" : "s"}</option>)}
            </select>
          </label>
          <label>Share your experience<textarea required maxLength={1000} value={draftText} onChange={(event) => setDraftText(event.target.value)} rows={3} /></label>
          <label>Photos (optional)<input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={selectPhotos} /></label>
          {photoError && <p role="alert">{photoError}</p>}
          {photos.length > 0 && <div className={styles.reviewPhotos}>{photos.map((photo, index) => <Image key={index} src={photo} alt={`Review attachment ${index + 1}`} width={88} height={88} unoptimized />)}</div>}
          <div className={styles.feedbackActions}><button className={styles.secondaryAction} type="button" onClick={() => setFormOpen(false)}>Cancel</button><button className={styles.primaryAction} type="submit">Save review preview</button></div>
        </form>
      )}
      {draft && <article className={styles.draftFeedback}><strong>Your review · Draft</strong><Stars rating={draft.rating} /><p>{draft.text}</p>{draft.photos.length > 0 && <div className={styles.reviewPhotos}>{draft.photos.map((photo, index) => <Image key={index} src={photo} alt={`Review attachment ${index + 1}`} width={88} height={88} unoptimized />)}</div>}</article>}
      <div className={styles.reviewControls}>
        <strong>Customer reviews</strong>
        <div>
          <label>Sort by <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}><option value="recent">Most recent</option><option value="helpful">Most helpful</option><option value="highest">Highest rating</option><option value="lowest">Lowest rating</option></select></label>
          <label>Rating <select value={ratingFilter} onChange={(event) => { setRatingFilter(event.target.value); setPage(1); }}><option value="all">All stars</option>{[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} star{value === 1 ? "" : "s"}</option>)}</select></label>
        </div>
      </div>
      <div className={styles.expandedReviewList}>
        {visible.map((review) => (
          <article key={review.id}>
            <header>
              <span className={styles.reviewerAvatar}>{review.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>
              <div><strong>{review.name}</strong><small><MarketplaceIcon name="check" /> Verified purchase (sample)</small></div>
              <div className={styles.reviewDate}><Stars rating={review.rating} /><time>{review.date}</time></div>
            </header>
            <h3>{review.title}</h3>
            <p>{review.text}</p>
            <button type="button" aria-pressed={helpful.includes(review.id)} className={styles.helpfulButton} onClick={() => setHelpful((current) => current.includes(review.id) ? current.filter((id) => id !== review.id) : [...current, review.id])}><MarketplaceIcon name="like" /> Helpful ({review.helpful + Number(helpful.includes(review.id))})</button>
          </article>
        ))}
        {!visible.length && <p className={styles.emptyFeedback}>No sample reviews match this rating.</p>}
      </div>
      {pages > 1 && <nav className={styles.pagination} aria-label="Review pages"><button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Previous page"><MarketplaceIcon name="chevronLeft" /></button>{Array.from({ length: pages }, (_, index) => <button key={index} type="button" aria-current={page === index + 1 ? "page" : undefined} onClick={() => setPage(index + 1)}>{index + 1}</button>)}<button type="button" disabled={page === pages} onClick={() => setPage(page + 1)} aria-label="Next page"><MarketplaceIcon name="chevronRight" /></button></nav>}
    </section>
  );
}

export function ProductQuestions({ product }: { product: MarketplaceProductDetail }) {
  const [question, setQuestion] = useState("");
  const [drafts, setDrafts] = useState<string[]>([]);
  const questions = [...product.questions, { question: "Can I pick up my order from the store?", answer: "Yes, choose store pickup during checkout and wait for confirmation before visiting." }];

  return (
    <section id="questions" className={styles.detailsSection} tabIndex={-1}>
      <div className={styles.feedbackHeading}><div><h2>Questions &amp; answers</h2><p>Ask {product.store} about this product</p></div></div>
      <form className={styles.questionForm} onSubmit={(event) => {
        event.preventDefault();
        if (!question.trim()) return;
        setDrafts((current) => [...current, question.trim()]);
        setQuestion("");
      }}>
        <label htmlFor="product-question">Ask the seller a question</label>
        <div><input id="product-question" required maxLength={500} value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about availability, features or warranty…" /><button type="submit" className={styles.primaryAction}>Ask question</button></div>
        <p>Questions are kept as drafts on this page. Seller messaging will be connected later.</p>
      </form>
      <div className={styles.questionList}>
        {drafts.map((text, index) => <article key={index}><div><span>Q</span><div><strong>{text}</strong><small>Your question · Draft</small></div></div></article>)}
        {questions.map((item) => <article key={item.question}><div><span>Q</span><div><strong>{item.question}</strong><small>Sample customer question</small></div></div><div><span className={styles.answerMarker}>A</span><div><p>{item.answer}</p><small>{product.store}</small></div></div></article>)}
      </div>
    </section>
  );
}
