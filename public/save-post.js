// Save first, then use the existing administrator approval checks.
// Retain the saved post even if approval fails, so a retry edits the same draft.
export async function savePost({api,data,post=null,reserve=false,onSaved=()=>{}}){
 if(reserve){
  const at=data.planned?Date.parse(data.planned+':00+09:00'):NaN;
  if(!Number.isFinite(at)||at<=Date.now())throw new Error('予約するには、未来の投稿日時を指定してください。');
 }
 const result=await api('posts',{...data,action:post?'edit':'create',id:post?.id,version:post?.version});
 const saved=Array.isArray(result)?result[0]:result;
 if(!saved?.id||!Number.isInteger(saved.version))throw new Error('保存結果を確認できません。投稿一覧を確認してから操作してください。');
 onSaved(saved);
 if(reserve){
  try{return await api('posts',{action:'approve',id:saved.id,version:saved.version});}
  catch(error){throw new Error('下書きは保存しましたが、予約を完了できませんでした。'+error.message+' 入力は残っています。内容を確認して再度予約できます。');}
 }
 return saved;
}
