import React, { useState } from 'react'
import ExifReader from 'exifreader/src/exif-reader';
import './App.css';

function App() {
  const [imagem, setImagem] = useState<File | null>(null);
  const [metadados, setMetadados] = useState<Record<string, unknown> | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function escolherImagem(evento: React.ChangeEvent<HTMLInputElement>) {
    setErro(null);
    const arquivo = evento.target.files?.[0] ?? null;
    setImagem(arquivo);
    setMetadados(null);

    if(!arquivo) {
      return;
    }

    try {
      const tags = await ExifReader.load(arquivo);
      setMetadados(tags);
    } catch (erro) {
      console.error("Houve um erro ao setar as tags: ", erro);
      if(erro instanceof Error) {
        setErro(erro.message);
      } else {
        setErro("Ocorreu um erro desconhecido.");
      }
      // setMetadados([]);
    }
  }

  return (
    <main className="bg-slate-800 h-full p-5">
      <h1 className="text-6xl font-bold text-slate-100 text-center mb-5">Leitor de metadados</h1>
      <section className='flex flex-col items-center mb-6'>
        <label htmlFor='imagem' className='text-2xl text-slate-100 w-fit'>Escolha uma imagem: </label>
        <input 
          id='imagem'
          type="file"
          accept='image/*'
          onChange={escolherImagem}
          className='text-1xl text-slate-80000 w-fit cursor-pointer bg-lime-500 p-3 rounded-xl' />
      </section>

      <section className='flex flex-col items-center'>
        {imagem && (
          <section>
            <img
              src={URL.createObjectURL(imagem)}
              alt="Prévia da imagem selecionada"
              width="300"
              className='rounded-xl'
            />

            <h2 className='text-slate-100'>Informaçõe do arquivo</h2>
            <p className='text-slate-100'>Nome: {imagem.name}</p>
            <p className='text-slate-100'>Formato: {imagem.type || "Desconhecido"}</p>
            <p className='text-slate-100'>Tamanho: {(imagem.size / 1024).toFixed(1)} KB</p>

            <h2>Metadados encontrados</h2>
            
            {metadados &&
              <table>
                <thead>
                  <tr>
                    <th>Campo</th>
                    <th>Valor</th>
                  </tr>
                </thead>

                <tbody>
                  {Object.entries(metadados).map(([key, tag]) => {
                    const val = 
                      typeof tag === "object" && tag !== null && "description" in tag
                        ? tag.description
                        : tag;
                      
                      return (
                        <tr key={key}>
                          <td>{key}</td>
                          <td>{String(val)}</td>
                        </tr>
                      );
                  })}
                </tbody>
              </table>
            }

            {erro && <p>Erro: {erro}</p>}
          </section>
        )
        }
      </section>
    </main>
  )
}

export default App
