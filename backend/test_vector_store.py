import asyncio
import numpy as np
from app.services.embedding_service import EmbeddingService
from app.services.vector_store import VectorStore
from app.core.config import settings

async def test_embeddings():
    print("Testing Embedding Service...")
    print(f"Configured dimension: {settings.VECTOR_DIMENSION}")
    
    # Initialize services
    embedding_service = EmbeddingService()
    vector_store = VectorStore()
    
    # Test texts
    texts = [
        "def hello(): print('Hello World')",
        "def add(a, b): return a + b"
    ]
    
    print(f"\nGenerating embeddings for {len(texts)} texts...")
    embeddings = await embedding_service.embed_batch(texts)
    
    print(f"Generated {len(embeddings)} embeddings")
    for i, emb in enumerate(embeddings):
        print(f"  Embedding {i}: shape={emb.shape}, dtype={emb.dtype}, dim={len(emb)}")
    
    # Create metadata
    metadata = [
        {'file_path': 'test1.py', 'content': texts[0]},
        {'file_path': 'test2.py', 'content': texts[1]}
    ]
    
    print(f"\nAdding embeddings to vector store...")
    total = await vector_store.add_embeddings(embeddings, metadata)
    print(f"Added successfully! Total vectors: {total}")
    
    # Test search
    print(f"\nTesting search...")
    query_embedding = await embedding_service.embed_query("hello world")
    results = await vector_store.search(query_embedding, k=2)
    
    print(f"Found {len(results)} results:")
    for i, (meta, score) in enumerate(results):
        print(f"  {i+1}. Score: {score:.4f}, File: {meta['file_path']}")
    
    # Save index
    print(f"\nSaving index...")
    await vector_store.save()
    print("Index saved successfully!")
    
    print("\n✓ Test completed successfully!")

if __name__ == "__main__":
    asyncio.run(test_embeddings())