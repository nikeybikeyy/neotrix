import { ArrowUpIcon, Paperclip } from 'lucide-react';
import * as React from 'react';
import { useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { ResizableTextareaProps, Textarea } from '@/components/ui/textarea';
import { cn, useElementSize } from '@/lib/utils';
import { isNil } from '@neotrix/shared';

import { FileInputPreview } from './file-input-preview';

export interface ChatMessage {
  textContent: string;
  files: File[];
}

interface ChatInputProps extends Omit<ResizableTextareaProps, 'onSubmit'> {
  onSendMessage: (message: ChatMessage) => void;
  disabled?: boolean;
  placeholder?: string;
}

const ChatInput = React.forwardRef<HTMLTextAreaElement, ChatInputProps>(
  (
    {
      className,
      onSendMessage,
      disabled = false,
      placeholder = 'Type your message here...',
      ...props
    },
    ref,
  ) => {
    const [input, setInput] = useState('');
    const [files, setFiles] = useState<File[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const filesPreviewContainerRef = useRef<HTMLDivElement | null>(null);
    const filesPreviewContainerSize = useElementSize(filesPreviewContainerRef);

    const handleFileChange = (selectedFiles: File[]) => {
      if (selectedFiles) {
        setFiles((prevFiles) => {
          const newFiles = [...prevFiles, ...selectedFiles];
          return newFiles;
        });
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };

    const removeFile = (index: number) => {
      setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
    };

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if ((!input && files.length === 0) || disabled) return;

      onSendMessage({
        textContent: input,
        files: files,
      });

      // Clear input fields
      setInput('');
      setFiles([]);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (!disabled && (input || files.length > 0)) {
          handleSubmit(e as unknown as React.FormEvent);
        }
      }
    };

    return (
      <div
        className="w-full relative z-20 group"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const selectedFiles = Array.from(e.dataTransfer.files);
          handleFileChange(selectedFiles);
        }}
      >
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 via-secondary/30 to-[#00E5CC]/30 rounded-2xl blur-lg opacity-20 group-focus-within:opacity-50 transition duration-500"></div>
        <form onSubmit={handleSubmit} className="relative flex flex-col w-full">
          <div className="rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl transition-all duration-300 focus-within:border-primary/50 focus-within:shadow-[0_0_30px_rgba(var(--primary),0.15)] flex flex-col overflow-hidden">
            {files.length > 0 && (
              <div
                className="px-4 py-3 w-full transition-all overflow-hidden border-b border-white/5 bg-white/5"
                style={{
                  height: `${filesPreviewContainerSize.height}px`,
                }}
              >
                <div
                  ref={filesPreviewContainerRef}
                  className="flex items-start gap-3 flex-wrap"
                >
                  {files.map((file, index) => (
                    <FileInputPreview
                      key={`${file.name}-${index}`}
                      file={file}
                      index={index}
                      onRemove={removeFile}
                    />
                  ))}
                </div>
              </div>
            )}
            <div className="relative flex items-end">
              <Textarea
                autoComplete="off"
                ref={ref}
                autoFocus
                minRows={1}
                maxRows={8}
                name="message"
                className={cn(
                  'px-5 py-4 text-[15px] leading-relaxed font-space placeholder:text-muted-foreground/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 w-full resize-none border-0 shadow-none focus-visible:ring-0 bg-transparent text-foreground custom-scrollbar',
                  className,
                )}
                value={input}
                onKeyDown={handleKeyDown}
                onChange={(e) => setInput(e.target.value)}
                onPaste={(e) => {
                  const selectedFiles = Array.from(e.clipboardData.items)
                    .filter((item) => item.kind === 'file')
                    .map((item) => item.getAsFile())
                    .filter((item) => !isNil(item));
                  handleFileChange(selectedFiles);
                }}
                placeholder={placeholder}
                disabled={disabled}
                {...props}
              />
              <div className="flex justify-end items-center gap-2 px-3 pb-3 absolute right-0 bottom-0 pointer-events-none">
                <label 
                  htmlFor="file-upload" 
                  className={cn(
                    "cursor-pointer p-2 rounded-xl transition-all duration-200 pointer-events-auto shadow-sm",
                    disabled ? "opacity-50 cursor-not-allowed text-muted-foreground" : "text-muted-foreground hover:bg-white/10 hover:text-foreground active:scale-95"
                  )}
                >
                  <Paperclip className="w-4 h-4" />
                </label>
                <input
                  ref={fileInputRef}
                  id="file-upload"
                  type="file"
                  multiple
                  onChange={(e) => {
                    handleFileChange(
                      (e.target.files && Array.from(e.target.files)) || [],
                    );
                  }}
                  className="hidden"
                  disabled={disabled}
                />
                <button
                  disabled={(!input && files.length === 0) || disabled}
                  type="submit"
                  className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-xl transition-all duration-300 pointer-events-auto border font-bold shadow-md",
                    (!input && files.length === 0) || disabled 
                      ? "bg-muted/50 border-white/5 text-muted-foreground cursor-not-allowed" 
                      : "bg-primary border-primary/50 text-primary-foreground hover:brightness-110 active:scale-95 hover:shadow-[0_0_15px_rgba(var(--primary),0.4)]"
                  )}
                >
                  <ArrowUpIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground/50 font-space mt-2 px-2 tracking-wide text-center uppercase">
            Shift + Enter to add a new line
          </p>
        </form>
      </div>
    );
  },
);

ChatInput.displayName = 'ChatInput';

export { ChatInput };
