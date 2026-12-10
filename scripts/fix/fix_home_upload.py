with open('src/pages/Home.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

old_func = """  async function handleStoryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    toast.info('Uploading story...');
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      
      // 1. ثبت به عنوان استوری
      const resStory = await createStory(user, 'Video Story 🎥', base64);
      
      // 2. ثبت همزمان به عنوان پست (برای نمایش در Shorts اکسپلور)
      const resPost = await createPost({ 
        user, 
        content: 'Short Video 🎬', 
        mediaUrl: base64, 
        categories: ['Highlights', 'Tutorials'] // دسته‌های پیش‌فرض برای شورت
      });

      if (resStory.success && resPost.success) { 
        toast.success('Story & Short uploaded!'); 
        loadData(); 
      } else {
        toast.error('Upload failed!');
      }
    };
  }"""

new_func = """  async function handleStoryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    toast.info('Uploading story...');
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      const resStory = await createStory(user, 'Video Story 🎥', base64);
      if (resStory.success) { 
        toast.success('Story uploaded!'); 
        loadData(); 
      } else {
        toast.error('Upload failed!');
      }
    };
  }"""

if old_func in code:
    code = code.replace(old_func, new_func)
    with open('src/pages/Home.tsx', 'w', encoding='utf-8') as f:
        f.write(code)
    print("✅ Home upload fixed!")
else:
    print("⚠️ Function not found. Maybe already changed.")
