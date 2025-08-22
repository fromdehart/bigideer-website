import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { content, type } = await req.json()
    
    console.log('🔍 Moderation request received:', { content: content?.substring(0, 100) + '...', type })
    
    if (!content || !type) {
      throw new Error('Missing content or type')
    }

    // Call OpenAI API for moderation
    const moderationResult = await moderateContent(content)
    console.log('✅ AI moderation result:', moderationResult)
    
    // Update the database with the result
    await updateContentStatus(content, type, moderationResult)
    
    return new Response(
      JSON.stringify({ 
        status: 'success', 
        moderation_result: moderationResult 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('❌ Error in moderation function:', error)
    return new Response(
      JSON.stringify({ 
        status: 'error', 
        message: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})

async function moderateContent(content: string): Promise<'approved' | 'needs_review'> {
  try {
    // Get OpenAI API key from environment
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY')
    if (!openaiApiKey) {
      console.warn('⚠️ OpenAI API key not found, defaulting to needs_review')
      return 'needs_review'
    }

    console.log('🤖 Calling OpenAI API with content length:', content.length)
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are a content moderator for a creative ideas platform. Your job is to identify content that should NOT be displayed publicly.

APPROVE content that is:
- Creative, innovative, or helpful ideas
- Educational content
- Appropriate for all audiences
- Clear and understandable
- Not spam or promotional

ONLY mark as "needs_review" if the content contains:
- Hate speech, violence, or adult content
- Spam, scams, or excessive promotional material
- Gibberish, random characters, or completely unintelligible text
- Personal attacks or harassment
- Illegal activities

For ideas and comments, be PERMISSIVE - approve anything that seems legitimate and creative. Only reject obvious violations.

Respond with ONLY "approved" or "needs_review".`
          },
          {
            role: 'user',
            content: content
          }
        ],
        max_tokens: 10,
        temperature: 0
      })
    })

    console.log('📡 OpenAI API response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ OpenAI API error response:', errorText)
      throw new Error(`OpenAI API error: ${response.status} - ${errorText}`)
    }

    const data = await response.json()
    console.log('📊 OpenAI API response data:', JSON.stringify(data, null, 2))
    
    const result = data.choices?.[0]?.message?.content?.toLowerCase().trim()
    console.log('🎯 Parsed result:', result)
    
    if (result === 'approved') {
      console.log('✅ Content approved by AI')
      return 'approved'
    } else if (result === 'needs_review') {
      console.log('⏳ Content marked for review by AI')
      return 'needs_review'
    } else {
      console.warn('⚠️ Unexpected AI response, defaulting to needs_review:', result)
      return 'needs_review'
    }

  } catch (error) {
    console.error('❌ OpenAI API error:', error)
    // Default to needs_review if API fails
    return 'needs_review'
  }
}

async function updateContentStatus(content: string, type: 'idea' | 'comment', status: 'approved' | 'needs_review') {
  try {
    console.log('💾 Updating content status:', { type, status, contentLength: content.length })
    
    // Get Supabase credentials from environment
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase credentials')
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    // Find the content by matching text (this is a simple approach)
    // In production, you might want to pass the ID instead
    if (type === 'idea') {
      const { data, error } = await supabase
        .from('ideas')
        .update({ status })
        .eq('description', content)
        .eq('status', 'needs_review')
        .limit(1)
      
      if (error) throw error
      console.log('✅ Idea status updated:', { rowsAffected: data?.length || 0 })
    } else if (type === 'comment') {
      const { data, error } = await supabase
        .from('comments')
        .update({ status })
        .eq('content', content)
        .eq('status', 'needs_review')
        .limit(1)
      
      if (error) throw error
      console.log('✅ Comment status updated:', { rowsAffected: data?.length || 0 })
    }

  } catch (error) {
    console.error('❌ Error updating content status:', error)
    // Don't throw here - we don't want to fail the entire request
  }
}
