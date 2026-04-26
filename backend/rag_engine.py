import os
from typing import List, Tuple
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.embeddings import OllamaEmbeddings
from langchain_community.chat_models import ChatOllama
from langchain_community.vectorstores import FAISS
from langchain.chains import ConversationalRetrievalChain
from langchain.memory import ConversationBufferMemory
import tempfile

class RAGEngine:
    def __init__(self):
        self.vector_store = None
        self.chain = None
        self.memory = ConversationBufferMemory(
            memory_key="chat_history",
            return_messages=True
        )
        self.llm = ChatOllama(temperature=0.3, model="llama3.2:3b")
        self.embeddings = OllamaEmbeddings(model="nomic-embed-text")

    def process_resume(self, file_path: str):
        loader = PyPDFLoader(file_path)
        documents = loader.load()
        
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=100
        )
        docs = text_splitter.split_documents(documents)
        
        # Initialize or update vector store
        if self.vector_store is None:
            self.vector_store = FAISS.from_documents(docs, self.embeddings)
        else:
            self.vector_store.add_documents(docs)
            
        self._init_chain()

    def _init_chain(self):
        if self.vector_store:
            self.chain = ConversationalRetrievalChain.from_llm(
                llm=self.llm,
                retriever=self.vector_store.as_retriever(search_kwargs={"k": 4}),
                memory=self.memory
            )

    def query(self, question: str, job_description: str) -> str:
        if not self.chain:
            return "Please upload your resume first."
            
        context_question = f"Target Job Description:\n{job_description}\n\nQuestion: {question}"
        response = self.chain.invoke({"question": context_question})
        return response['answer']
